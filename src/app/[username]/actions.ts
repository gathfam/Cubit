"use server";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfig } from "@/lib/supabase/config";
import { BlockedHostError, safeFetchHtml } from "@/lib/server/safe-fetch";
import {
  MAX_ITEMS,
  isUuid,
  normalizeHttpUrl,
  sanitizeBentoItem,
} from "@/lib/bento/sanitize";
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
const AVATAR_BUCKET = "avatars";
const BENTO_IMAGE_BUCKET = "bento-images";
const MAX_URL_LENGTH = 500;

// Bukan export: setiap export di file "use server" menjadi endpoint Server Action.
function readStoragePath(url: string, userId: string, bucket: string) {
  if (!url || url.length > 2048) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (parsed.origin !== new URL(supabaseConfig().url).origin) return null;

  const prefix = `/storage/v1/object/public/${bucket}/`;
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

  const oldPath = readStoragePath(
    current.avatar_url ?? "",
    user.id,
    AVATAR_BUCKET,
  );
  const newPath = readStoragePath(value, user.id, AVATAR_BUCKET);
  if (oldPath !== null && oldPath !== newPath) {
    const { error: removeError } = await supabase.storage
      .from(AVATAR_BUCKET)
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


type LinkMetadataResponse =
  | { ok: true; data: LinkMetadataResult }
  | { ok: false; error: string };

export async function fetchLinkMetadata(
  rawUrl: string,
): Promise<LinkMetadataResponse> {
  // Setiap Server Action adalah endpoint publik: tanpa cek ini siapa pun
  // bisa memakai server sebagai proxy fetch.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Kamu harus login." };

  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { ok: false, error: "URL tidak boleh kosong." };
  }

  const normalized = normalizeHttpUrl(rawUrl);
  if (!normalized) {
    return { ok: false, error: "Format URL tidak valid." };
  }
  const parsed = new URL(normalized);

  const fallback: LinkMetadataResponse = {
    ok: true,
    data: {
      url: parsed.toString(),
      title: parsed.hostname.replace(/^www\./, ""),
      description: "",
      faviconUrl: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(parsed.hostname)}&sz=64`,
    },
  };

  try {
    // safeFetchHtml memvalidasi IP pada saat connect, mengikuti redirect
    // secara manual (tiap hop dicek ulang), dan membatasi ukuran body.
    const res = await safeFetchHtml(parsed);
    if (!res.ok) return fallback;

    const html = res.html.slice(0, 100_000);
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const rawTitle =
      readMetaContent(html, "og:title") ||
      titleMatch?.[1]?.trim() ||
      fallback.data.title;

    const description =
      readMetaContent(html, "og:description") ||
      readMetaContent(html, "description");

    let faviconUrl = fallback.data.faviconUrl;
    const iconHref = readIconHref(html);
    if (iconHref) {
      try {
        const icon = new URL(iconHref, res.finalUrl);
        if (icon.protocol === "https:" || icon.protocol === "http:") {
          faviconUrl = icon.toString();
        }
      } catch {
        // pakai fallback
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
  } catch (err) {
    if (err instanceof BlockedHostError) {
      return { ok: false, error: "Host lokal/privat tidak diizinkan." };
    }
    return fallback;
  }
}

function imageUrlOf(content: Json): string {
  if (typeof content !== "object" || content === null || Array.isArray(content))
    return "";
  const url = content.image_url;
  return typeof url === "string" ? url : "";
}

export async function syncBentoItems(
  items: BentoItem[],
  deletedIds: string[],
): Promise<{ ok: true } | { ok: false; error: string }> {
  // Payload datang dari client: perlakukan sebagai tak tepercaya.
  if (!Array.isArray(items) || !Array.isArray(deletedIds)) {
    return { ok: false, error: "Data tidak valid." };
  }
  if (items.length > MAX_ITEMS) {
    return { ok: false, error: `Maksimal ${MAX_ITEMS} kartu.` };
  }
  if (deletedIds.length > 500 || !deletedIds.every(isUuid)) {
    return { ok: false, error: "Data tidak valid." };
  }

  const clean: BentoItem[] = [];
  for (const raw of items) {
    const item = sanitizeBentoItem(raw);
    if (!item) return { ok: false, error: "Ada kartu dengan data tidak valid." };
    clean.push(item);
  }
  const keptIds = new Set(clean.map((i) => i.id));
  if (keptIds.size !== clean.length) {
    return { ok: false, error: "Data tidak valid." };
  }
  const idsToDelete = deletedIds.filter((id) => !keptIds.has(id));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Kamu harus login untuk menyimpan perubahan." };
  }

  // Snapshot URL gambar sebelum menulis, untuk membersihkan file yatim nanti.
  const { data: existingImages, error: readError } = await supabase
    .from("bento_items")
    .select("id, content")
    .eq("user_id", user.id)
    .eq("type", "image");
  if (readError) {
    console.error("syncBentoItems image snapshot failed:", readError);
  }

  if (idsToDelete.length > 0) {
    const { error: deleteError } = await supabase
      .from("bento_items")
      .delete()
      .eq("user_id", user.id)
      .in("id", idsToDelete);

    if (deleteError) {
      console.error("syncBentoItems delete failed:", deleteError);
      return { ok: false, error: "Gagal menghapus kartu dari server." };
    }
  }

  if (clean.length > 0) {
    const rows = clean.map((item, idx) => ({
      id: item.id,
      user_id: user.id,
      type: item.type,
      position_order: idx,
      col_span: item.col_span,
      row_span: item.row_span,
      content: item.content as unknown as Json,
    }));

    const { error: upsertError } = await supabase
      .from("bento_items")
      .upsert(rows, { onConflict: "id" });

    if (upsertError) {
      console.error("syncBentoItems upsert failed:", upsertError);
      return { ok: false, error: "Gagal menyimpan kartu ke server." };
    }
  }

  if (existingImages && existingImages.length > 0) {
    await removeOrphanedBentoImages(
      supabase,
      user.id,
      existingImages,
      clean,
      new Set([...keptIds, ...idsToDelete]),
    );
  }

  return { ok: true };
}

async function removeOrphanedBentoImages(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  before: Array<{ id: string; content: Json }>,
  after: BentoItem[],
  touchedIds: Set<string>,
) {
  const pathOf = (url: string) =>
    readStoragePath(url, userId, BENTO_IMAGE_BUCKET);

  const referenced = new Set<string>();
  for (const item of after) {
    if (item.type !== "image") continue;
    const path = pathOf(item.content.image_url);
    if (path) referenced.add(path);
  }
  // Baris yang tidak ikut payload ini tetap ada di DB: gambarnya masih dipakai.
  for (const row of before) {
    if (touchedIds.has(row.id)) continue;
    const path = pathOf(imageUrlOf(row.content));
    if (path) referenced.add(path);
  }

  const orphans = new Set<string>();
  for (const row of before) {
    const path = pathOf(imageUrlOf(row.content));
    if (path && !referenced.has(path)) orphans.add(path);
  }
  if (orphans.size === 0) return;

  const { error } = await supabase.storage
    .from(BENTO_IMAGE_BUCKET)
    .remove([...orphans]);
  // Data kartu sudah tersimpan; file yatim cukup dicatat.
  if (error) console.error("syncBentoItems orphan cleanup failed:", error);
}
