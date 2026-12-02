"use server";
import { createClient } from "@/lib/supabase/server";
import type { BentoItem } from "@/types/bento";
import type { Json } from "@/types/database";

export type UpdateProfileState = {
  ok: boolean;
  error: string | null;
};

const MAX_LENGTH = {
  display_name: 50,
  bio: 300,
} as const;

export async function updateProfileField(
  // _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const field = String(formData.get("field") ?? "");
  const value = String(formData.get("value") ?? "").trim();

  if (field !== "display_name" && field !== "bio")
    return { ok: false, error: "Field tidak diizinkan." };

  if (value.length > MAX_LENGTH[field])
    return { ok: false, error: `Maksimal ${MAX_LENGTH[field]} karakter.` };

  if (field === "display_name" && value.length === 0)
    return { ok: false, error: "Nama tidak boleh kosong." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Kamu harus login." };

  const patch =
    field === "display_name" ? { display_name: value } : { bio: value };

  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", user.id)
    .select("id");

  if (error) {
    console.error("updateProfileField failed", field, error);

    throw new Error("Gagal menyimpan profil", { cause: error });
  }

  if (data.length === 0)
    return { ok: false, error: "Tidak ada baris yang berubah" };

  return { ok: true, error: null };
}

// Profile Upload
const bucket = "avatars";
const prefix = "/storage/v1/object/public/avatars/";
const MAX_URL_LENGTH = 500;

// Bukan export: setiap export di file "use server" menjadi endpoint Server Action.
function readStoragePath(url: string, userId: string) {
  if (!url || url.length > MAX_URL_LENGTH) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (!parsed.pathname.startsWith(prefix)) return null;

  let path: string;
  try {
    path = decodeURIComponent(parsed.pathname.slice(prefix.length));
  } catch {
    return null;
  }

  return path.startsWith(`${userId}/`) ? path : null;
}

export async function updateAvatarUrl(
  url: string,
): Promise<UpdateProfileState> {
  const value = url.trim();
  if (value.length === 0)
    return { ok: false, error: "URL tidak boleh kosong." };
  if (value.length > MAX_URL_LENGTH)
    return { ok: false, error: "URL terlalu panjang." };

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return { ok: false, error: "URL tidak valid." };
  }
  if (parsed.protocol !== "https:")
    return { ok: false, error: "URL harus diawali https://" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Kamu harus login." };

  const { data: current, error: readError } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", user.id)
    .single();

  if (readError) {
    console.error("updateAvatarUrl read failed", readError);
    throw new Error("Gagal membaca profil", { cause: readError });
  }
  if (!current) return { ok: false, error: "Profil tidak ditemukan." };

  const { data: updated, error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: value })
    .eq("id", user.id)
    .select("id");

  if (updateError) {
    console.error("updateAvatarUrl failed", updateError);
    throw new Error("Gagal mengubah profil", { cause: updateError });
  }
  if (updated.length === 0)
    return { ok: false, error: "Tidak ada baris yang berubah" };

  const oldPath = readStoragePath(current.avatar_url ?? "", user.id);
  const newPath = readStoragePath(value, user.id);
  if (oldPath !== null && oldPath !== newPath) {
    const { error: removeError } = await supabase.storage
      .from(bucket)
      .remove([oldPath]);
    // Profil sudah tersimpan; file yatim cukup dicatat, jangan menggagalkan simpan.
    if (removeError)
      console.error("updateAvatarUrl remove failed", removeError);
  }

  return { ok: true, error: null };
}

export interface LinkMetadataResult {
  url: string;
  title: string;
  description: string;
  faviconUrl: string;
}

function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower.endsWith(".local")
  ) {
    return true;
  }
  return /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(
    lower,
  );
}

function readMetaContent(html: string, attrValue: string): string {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(
      `<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`,
      "i",
    ),
    new RegExp(
      `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`,
      "i",
    ),
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) return match[1].trim();
  }
  return "";
}

function readIconHref(html: string): string {
  const patterns = [
    /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]+href=["']([^"']+)["']/i,
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*icon[^"']*["']/i,
  ];
  for (const re of patterns) {
    const match = html.match(re);
    if (match?.[1]) return match[1].trim();
  }
  return "";
}

export async function fetchLinkMetadata(
  rawUrl: string,
): Promise<{ ok: true; data: LinkMetadataResult } | { ok: false; error: string }> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "URL tidak boleh kosong." };
  }

  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return { ok: false, error: "Format URL tidak valid." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Hanya URL http/https yang didukung." };
  }
  if (isBlockedHost(parsed.hostname)) {
    return { ok: false, error: "Host lokal/privat tidak diizinkan." };
  }

  const fallbackTitle = parsed.hostname.replace(/^www\./, "");
  const fallbackFavicon = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`;

  try {
    const res = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(4000),
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; BentoBot/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });

    if (!res.ok) {
      return {
        ok: true,
        data: {
          url: parsed.toString(),
          title: fallbackTitle,
          description: "",
          faviconUrl: fallbackFavicon,
        },
      };
    }

    const html = (await res.text()).slice(0, 100_000);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogTitle = readMetaContent(html, "og:title");
    const rawTitle = ogTitle || titleMatch?.[1]?.trim() || fallbackTitle;

    const description =
      readMetaContent(html, "og:description") ||
      readMetaContent(html, "description");

    const iconHref = readIconHref(html);
    let faviconUrl = fallbackFavicon;
    if (iconHref) {
      try {
        faviconUrl = new URL(iconHref, parsed.origin).toString();
      } catch {
        faviconUrl = fallbackFavicon;
      }
    }

    return {
      ok: true,
      data: {
        url: parsed.toString(),
        title: rawTitle.slice(0, 120),
        description: description.slice(0, 200),
        faviconUrl,
      },
    };
  } catch {
    return {
      ok: true,
      data: {
        url: parsed.toString(),
        title: fallbackTitle,
        description: "",
        faviconUrl: fallbackFavicon,
      },
    };
  }
}

const VALID_TYPES = new Set(["social", "text", "image"]);

export async function syncBentoItems(
  items: BentoItem[],
  deletedIds: string[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Kamu harus login untuk menyimpan perubahan." };
  }

  if (deletedIds.length > 0) {
    const { error: deleteError } = await supabase
      .from("bento_items")
      .delete()
      .eq("user_id", user.id)
      .in("id", deletedIds);

    if (deleteError) {
      console.error("syncBentoItems delete failed:", deleteError);
      return { ok: false, error: "Gagal menghapus kartu dari server." };
    }
  }

  if (items.length > 0) {
    const rows = items.map((item, idx) => {
      if (!VALID_TYPES.has(item.type)) {
        throw new Error(`Invalid bento item type: ${item.type}`);
      }
      const colSpan = item.col_span === 2 ? 2 : 1;
      const rowSpan = item.row_span === 2 ? 2 : 1;

      return {
        id: item.id,
        user_id: user.id,
        type: item.type,
        position_order: idx,
        col_span: colSpan,
        row_span: rowSpan,
        content: item.content as unknown as Json,
      };
    });

    const { error: upsertError } = await supabase
      .from("bento_items")
      .upsert(rows, { onConflict: "id" });

    if (upsertError) {
      console.error("syncBentoItems upsert failed:", upsertError);
      return { ok: false, error: "Gagal menyimpan kartu ke server." };
    }
  }

  return { ok: true };
}
