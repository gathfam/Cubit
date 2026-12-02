// Server-only: memakai modul node:*. Jangan diimpor dari komponen client.
import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import zlib from "node:zlib";
import type { Readable } from "node:stream";

/**
 * Alamat yang tidak boleh dihubungi server (loopback, privat, link-local,
 * metadata cloud, CGNAT, dokumentasi, multicast, NAT64/6to4).
 * BlockList juga mencocokkan IPv4-mapped IPv6 (::ffff:a.b.c.d) ke aturan IPv4.
 */
const BLOCKED = new net.BlockList();
for (const [addr, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  BLOCKED.addSubnet(addr, prefix, "ipv4");
}
for (const [addr, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["100::", 64],
  ["2001:db8::", 32],
  ["2002::", 16],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  BLOCKED.addSubnet(addr, prefix, "ipv6");
}

export function isBlockedAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) return BLOCKED.check(address, "ipv4");
  if (family === 6) return BLOCKED.check(address, "ipv6");
  return true;
}

export class BlockedHostError extends Error {
  constructor(host: string) {
    super(`Blocked host: ${host}`);
    this.name = "BlockedHostError";
  }
}

/**
 * Dipanggil oleh socket TEPAT sebelum connect, jadi IP yang divalidasi adalah
 * IP yang benar-benar dihubungi (menutup celah DNS rebinding).
 */
const safeLookup: net.LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) {
      callback(err, "", 0);
      return;
    }
    const list = addresses as dns.LookupAddress[];
    if (list.length === 0 || list.some((a) => isBlockedAddress(a.address))) {
      callback(new BlockedHostError(hostname), "", 0);
      return;
    }
    if (options.all) {
      callback(null, list);
    } else {
      callback(null, list[0].address, list[0].family);
    }
  });
};

/** URL hostname untuk IPv6 memakai kurung siku; net.isIP butuh tanpa kurung. */
function bareHost(hostname: string): string {
  return hostname.startsWith("[") && hostname.endsWith("]")
    ? hostname.slice(1, -1)
    : hostname;
}

/**
 * Validasi statis sebelum request. Literal IP divalidasi di sini karena
 * Node melewati `lookup` untuk literal IP.
 */
export function assertPublicHttpUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new BlockedHostError(url.hostname);
  }
  if (url.username || url.password) {
    throw new BlockedHostError(url.hostname);
  }
  const host = bareHost(url.hostname).toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new BlockedHostError(host);
  }
  if (net.isIP(host) && isBlockedAddress(host)) {
    throw new BlockedHostError(host);
  }
}

interface HopResult {
  status: number;
  location: string | null;
  contentType: string;
  body: string;
}

const MAX_BODY_BYTES = 256 * 1024;

function decodeStream(res: http.IncomingMessage): Readable {
  const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
  if (encoding === "gzip" || encoding === "x-gzip")
    return res.pipe(zlib.createGunzip());
  if (encoding === "deflate") return res.pipe(zlib.createInflate());
  if (encoding === "br") return res.pipe(zlib.createBrotliDecompress());
  return res;
}

function requestOnce(url: URL, signal: AbortSignal): Promise<HopResult> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        signal,
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; BentoBot/1.0)",
          accept: "text/html,application/xhtml+xml",
          "accept-encoding": "gzip, deflate, br",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const location =
          typeof res.headers.location === "string"
            ? res.headers.location
            : null;
        const contentType = String(res.headers["content-type"] ?? "");

        const isHtml = /text\/html|application\/xhtml\+xml/i.test(contentType);
        if (status >= 300 || !isHtml) {
          res.resume();
          resolve({ status, location, contentType, body: "" });
          return;
        }

        const stream = decodeStream(res);
        const chunks: Buffer[] = [];
        let size = 0;
        let settled = false;

        const finish = () => {
          if (settled) return;
          settled = true;
          resolve({
            status,
            location,
            contentType,
            body: new TextDecoder("utf-8").decode(Buffer.concat(chunks)),
          });
        };

        stream.on("data", (chunk: Buffer) => {
          if (settled) return;
          const room = MAX_BODY_BYTES - size;
          chunks.push(chunk.subarray(0, room));
          size += Math.min(chunk.length, room);
          // <head> biasanya di awal; berhenti membaca begitu batas tercapai.
          if (size >= MAX_BODY_BYTES) {
            finish();
            req.destroy();
          }
        });
        stream.on("end", finish);
        stream.on("error", (err) => {
          if (settled) return;
          settled = true;
          reject(err);
        });
      },
    );
    req.on("error", reject);
    req.end();
  });
}

export interface SafeFetchResult {
  finalUrl: URL;
  ok: boolean;
  html: string;
}

/**
 * GET HTML dari URL publik. Melempar `BlockedHostError` kalau URL (atau
 * redirect-nya) mengarah ke host/IP internal.
 */
export async function safeFetchHtml(
  input: URL,
  { timeoutMs = 4000, maxRedirects = 3 } = {},
): Promise<SafeFetchResult> {
  const signal = AbortSignal.timeout(timeoutMs);
  let current = input;

  for (let hop = 0; hop <= maxRedirects; hop++) {
    assertPublicHttpUrl(current);
    const res = await requestOnce(current, signal);

    if (res.status >= 300 && res.status < 400 && res.location) {
      current = new URL(res.location, current);
      continue;
    }

    return {
      finalUrl: current,
      ok: res.status >= 200 && res.status < 300 && res.body.length > 0,
      html: res.body,
    };
  }

  return { finalUrl: current, ok: false, html: "" };
}
