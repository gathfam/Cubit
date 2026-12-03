import type {
  BentoItem,
  BentoItemType,
  ImageContent,
  SocialContent,
  SocialPlatform,
  TextContent,
} from "@/types/bento";
import { LAYOUT_COLS, MOBILE_COLS } from "./constants";

/** Batas panjang field konten. Dipakai input client (maxLength) & server. */
export const CONTENT_LIMITS = {
  url: 2048,
  social_username: 100,
  custom_title: 80,
  site_title: 120,
  site_description: 200,
  text_title: 80,
  text_body: 500,
  caption: 120,
  alt_text: 200,
} as const;

export const MAX_ITEMS = 100;
export const MAX_GRID_ROW = 1000;

const ITEM_TYPES = new Set<BentoItemType>(["social", "text", "image"]);
const PLATFORMS = new Set<SocialPlatform>([
  "github",
  "linkedin",
  "instagram",
  "twitter",
  "youtube",
  "custom",
]);
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

/**
 * Normalisasi URL buatan pengguna: tanpa skema → `https://`, hanya http/https
 * yang lolos. Mengembalikan "" kalau tidak valid.
 */
export function normalizeHttpUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > CONTENT_LIMITS.url) return "";
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  try {
    const url = new URL(hasScheme ? trimmed : `https://${trimmed}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function optStr(value: unknown, max: number): string | undefined {
  return typeof value === "string" ? value.slice(0, max) : undefined;
}

function optUrl(value: unknown): string | undefined {
  const url = normalizeHttpUrl(value);
  return url || undefined;
}

function intInRange(value: unknown, min: number, max: number) {
  return typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
    ? value
    : undefined;
}

/** Hapus key bernilai undefined supaya JSONB tetap bersih. */
function compact<T extends object>(obj: T): T {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  ) as T;
}

function gridOf(raw: Record<string, unknown>) {
  const mobileX = intInRange(raw.mobile_grid_x, 0, MOBILE_COLS - 1);
  const mobileY = intInRange(raw.mobile_grid_y, 0, MAX_GRID_ROW);
  const hasMobile = mobileX !== undefined && mobileY !== undefined;
  return {
    grid_x: intInRange(raw.grid_x, 0, LAYOUT_COLS - 1),
    grid_y: intInRange(raw.grid_y, 0, MAX_GRID_ROW),
    // Koordinat mobile hanya berarti kalau lengkap berpasangan.
    mobile_grid_x: hasMobile ? mobileX : undefined,
    mobile_grid_y: hasMobile ? mobileY : undefined,
  };
}

function sanitizeSocial(raw: Record<string, unknown>): SocialContent {
  const platform = PLATFORMS.has(raw.platform as SocialPlatform)
    ? (raw.platform as SocialPlatform)
    : "custom";
  return compact({
    platform,
    url: normalizeHttpUrl(raw.url),
    username: str(raw.username, CONTENT_LIMITS.social_username),
    custom_title: optStr(raw.custom_title, CONTENT_LIMITS.custom_title),
    site_title: optStr(raw.site_title, CONTENT_LIMITS.site_title),
    site_description: optStr(
      raw.site_description,
      CONTENT_LIMITS.site_description,
    ),
    favicon_url: optUrl(raw.favicon_url),
    ...gridOf(raw),
  });
}

function sanitizeText(raw: Record<string, unknown>): TextContent {
  return compact({
    title: str(raw.title, CONTENT_LIMITS.text_title),
    body: str(raw.body, CONTENT_LIMITS.text_body),
    bg_color:
      typeof raw.bg_color === "string" && HEX_COLOR_RE.test(raw.bg_color)
        ? raw.bg_color
        : undefined,
    ...gridOf(raw),
  });
}

function sanitizeImage(raw: Record<string, unknown>): ImageContent {
  return compact({
    image_url: normalizeHttpUrl(raw.image_url),
    caption: optStr(raw.caption, CONTENT_LIMITS.caption),
    alt_text: optStr(raw.alt_text, CONTENT_LIMITS.alt_text),
    ...gridOf(raw),
  });
}

/**
 * Validasi + normalisasi satu item dari sumber tak tepercaya (payload client
 * atau baris DB). Field tak dikenal dibuang. `null` = item tidak bisa dipakai
 * (id/tipe tidak valid).
 */
export function sanitizeBentoItem(raw: unknown): BentoItem | null {
  if (!isRecord(raw)) return null;
  if (!isUuid(raw.id)) return null;
  if (!ITEM_TYPES.has(raw.type as BentoItemType)) return null;

  const base = {
    id: raw.id,
    user_id: typeof raw.user_id === "string" ? raw.user_id : "",
    position_order: intInRange(raw.position_order, 0, 1_000_000) ?? 0,
    col_span: raw.col_span === 2 ? (2 as const) : (1 as const),
    row_span: raw.row_span === 2 ? (2 as const) : (1 as const),
  };
  const content = isRecord(raw.content) ? raw.content : {};

  switch (raw.type as BentoItemType) {
    case "social":
      return { ...base, type: "social", content: sanitizeSocial(content) };
    case "text":
      return { ...base, type: "text", content: sanitizeText(content) };
    case "image":
      return { ...base, type: "image", content: sanitizeImage(content) };
  }
}
