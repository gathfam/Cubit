"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImageContent } from "@/types/bento";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useBentoStore } from "@/stores/bento-stores";
import { HugeiconsIcon } from "@hugeicons/react";
import { Image01Icon } from "@hugeicons/core-free-icons";

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

interface ImageCardProps {
  itemId: string;
  userId: string;
  content: ImageContent;
  col_span: 1 | 2;
  row_span: 1 | 2;
  isOwner: boolean;
}

export function ImageCard({
  itemId,
  userId,
  content,
  col_span,
  row_span,
  isOwner,
}: ImageCardProps) {
  const updateItemContent = useBentoStore((state) => state.updateItemContent);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const sizeKey = `${col_span}x${row_span}` as const;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      toast.error("Format gambar harus PNG, JPG, atau WebP.");
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Ukuran gambar maksimal 2 MB.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("bento-images")
        .upload(path, file, { upsert: false });

      if (uploadError) {
        toast.error(uploadError.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("bento-images").getPublicUrl(path);

      updateItemContent(itemId, {
        ...content,
        image_url: publicUrl,
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-muted/40">
      {isOwner ? (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
      ) : null}

      {!content.image_url ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
          <HugeiconsIcon
            icon={Image01Icon}
            className="size-6 text-muted-foreground"
          />
          {isOwner ? (
            <button
              type="button"
              disabled={uploading}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {uploading ? "Mengunggah..." : "Pilih Gambar"}
            </button>
          ) : (
            <span className="text-xs text-muted-foreground">Tanpa gambar</span>
          )}
        </div>
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={content.image_url}
            alt={content.alt_text || content.caption || "Gambar portofolio"}
            draggable={false}
            onDragStart={(e) => {
              if (isOwner) e.preventDefault();
            }}
            className="h-full w-full object-cover"
          />

          {isOwner ? (
            <button
              type="button"
              disabled={uploading}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => fileInputRef.current?.click()}
              className="absolute top-2.5 right-2.5 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 focus-within:opacity-100 hover:bg-black/75"
            >
              {uploading ? "..." : "Ganti"}
            </button>
          ) : null}

          {sizeKey === "1x1" ? (
            content.caption ? (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2.5 opacity-0 transition-opacity group-hover:opacity-100">
                <p className="truncate text-xs font-medium text-white">
                  {content.caption}
                </p>
              </div>
            ) : null
          ) : sizeKey === "2x1" ? (
            content.caption || isOwner ? (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 left-2.5 max-w-[80%] rounded-full bg-black/55 px-3 py-1 backdrop-blur-md"
              >
                {isOwner ? (
                  <input
                    type="text"
                    value={content.caption ?? ""}
                    maxLength={80}
                    onChange={(e) =>
                      updateItemContent(itemId, {
                        ...content,
                        caption: e.target.value,
                      })
                    }
                    placeholder="Tambah caption..."
                    className="w-full bg-transparent text-xs font-medium text-white outline-none placeholder:text-white/65"
                  />
                ) : (
                  <p className="truncate text-xs font-medium text-white">
                    {content.caption}
                  </p>
                )}
              </div>
            ) : null
          ) : content.caption || isOwner ? (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3.5"
            >
              {isOwner ? (
                <input
                  type="text"
                  value={content.caption ?? ""}
                  maxLength={120}
                  onChange={(e) =>
                    updateItemContent(itemId, {
                      ...content,
                      caption: e.target.value,
                    })
                  }
                  placeholder="Tambah caption..."
                  className={cn(
                    "w-full bg-transparent font-medium text-white outline-none placeholder:text-white/65",
                    sizeKey === "2x2" ? "text-sm" : "text-xs",
                  )}
                />
              ) : (
                <p
                  className={cn(
                    "font-medium text-white",
                    sizeKey === "2x2" ? "text-sm" : "text-xs",
                  )}
                >
                  {content.caption}
                </p>
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
