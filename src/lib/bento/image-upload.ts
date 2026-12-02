export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const IMAGE_ACCEPT_ATTR =
  "image/png,image/jpeg,image/webp,image/gif,image/avif,.png,.jpg,.jpeg,.jfif,.jpe,.webp,.gif,.avif";

export const SUPPORTED_IMAGE_FORMATS_LABEL =
  "PNG, JPG, JPEG, JFIF, WebP, GIF, atau AVIF";

export interface ImageUploadMeta {
  ext: string;
  contentType: string;
}

const MIME_META: Record<string, ImageUploadMeta> = {
  "image/png": { ext: "png", contentType: "image/png" },
  "image/jpeg": { ext: "jpg", contentType: "image/jpeg" },
  "image/jpg": { ext: "jpg", contentType: "image/jpeg" },
  "image/pjpeg": { ext: "jpg", contentType: "image/jpeg" },
  "image/jfif": { ext: "jpg", contentType: "image/jpeg" },
  "image/webp": { ext: "webp", contentType: "image/webp" },
  "image/gif": { ext: "gif", contentType: "image/gif" },
  "image/avif": { ext: "avif", contentType: "image/avif" },
};

const EXT_META: Record<string, ImageUploadMeta> = {
  png: { ext: "png", contentType: "image/png" },
  jpg: { ext: "jpg", contentType: "image/jpeg" },
  jpeg: { ext: "jpg", contentType: "image/jpeg" },
  jfif: { ext: "jpg", contentType: "image/jpeg" },
  jpe: { ext: "jpg", contentType: "image/jpeg" },
  webp: { ext: "webp", contentType: "image/webp" },
  gif: { ext: "gif", contentType: "image/gif" },
  avif: { ext: "avif", contentType: "image/avif" },
};

/** Resolves normalized file extension and Content-Type, falling back to filename extension when browser omits MIME. */
export function resolveImageUploadMeta(file: File): ImageUploadMeta | null {
  const mime = file.type.toLowerCase().trim();
  if (mime && MIME_META[mime]) {
    return MIME_META[mime];
  }

  const dotIdx = file.name.lastIndexOf(".");
  if (dotIdx !== -1) {
    const rawExt = file.name.slice(dotIdx + 1).toLowerCase().trim();
    if (EXT_META[rawExt]) {
      return EXT_META[rawExt];
    }
  }

  return null;
}
