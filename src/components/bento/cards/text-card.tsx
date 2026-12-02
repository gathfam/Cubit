"use client";

import { useState } from "react";
import { TextContent } from "@/types/bento";
import { cn } from "@/lib/utils";
import { TEXT_COLOR_PRESETS } from "@/lib/bento/constants";
import { useBentoStore } from "@/stores/bento-stores";

interface TextCardProps {
  itemId: string;
  content: TextContent;
  col_span: 1 | 2;
  row_span: 1 | 2;
  isOwner: boolean;
}

export function TextCard({
  itemId,
  content,
  col_span,
  row_span,
  isOwner,
}: TextCardProps) {
  const updateItemContent = useBentoStore((state) => state.updateItemContent);
  const [isEditing, setIsEditing] = useState(false);
  const sizeKey = `${col_span}x${row_span}` as const;

  const hasCustomBg =
    Boolean(content.bg_color) &&
    content.bg_color?.toUpperCase() !== "#FFFFFF";

  const surfaceStyle = hasCustomBg
    ? { backgroundColor: content.bg_color, color: "#171717" }
    : undefined;

  const bodyClampClass =
    sizeKey === "1x1"
      ? "line-clamp-2 text-xs"
      : sizeKey === "2x1"
        ? "line-clamp-2 text-xs"
        : sizeKey === "1x2"
          ? "line-clamp-6 text-xs leading-relaxed"
          : "text-sm leading-relaxed";

  const isEmpty = !content.title.trim() && !content.body.trim();

  return (
    <div
      style={surfaceStyle}
      onClick={() => {
        if (isOwner && !isEditing) setIsEditing(true);
      }}
      className="relative flex h-full w-full flex-col justify-between gap-2 p-4"
    >
      {isOwner ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-full border border-black/10 bg-white/85 px-1.5 py-1 opacity-0 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-100 focus-within:opacity-100"
        >
          {TEXT_COLOR_PRESETS.map((preset) => {
            const active =
              (content.bg_color ?? "#FFFFFF").toUpperCase() ===
              preset.bgHex.toUpperCase();
            return (
              <button
                key={preset.id}
                type="button"
                aria-label={`Warna ${preset.label}`}
                title={preset.label}
                onClick={() =>
                  updateItemContent(itemId, {
                    ...content,
                    bg_color: preset.bgHex,
                  })
                }
                style={{ backgroundColor: preset.bgHex }}
                className={cn(
                  "size-3.5 rounded-full border border-black/15 transition-transform",
                  active && "scale-110 ring-2 ring-primary ring-offset-1",
                )}
              />
            );
          })}
        </div>
      ) : null}

      {isOwner && isEditing ? (
        <div
          className="flex h-full flex-col gap-1.5"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsEditing(false);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setIsEditing(false);
          }}
        >
          <input
            type="text"
            autoFocus
            value={content.title}
            maxLength={80}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) =>
              updateItemContent(itemId, {
                ...content,
                title: e.target.value,
              })
            }
            placeholder="Judul catatan..."
            className={cn(
              "w-full bg-transparent font-semibold outline-none placeholder:opacity-45",
              sizeKey === "2x2" ? "text-base" : "text-sm",
            )}
          />
          {sizeKey !== "1x1" || !content.title ? (
            <textarea
              value={content.body}
              maxLength={500}
              onPointerDown={(e) => e.stopPropagation()}
              onChange={(e) =>
                updateItemContent(itemId, {
                  ...content,
                  body: e.target.value,
                })
              }
              placeholder="Tulis sesuatu di sini..."
              className={cn(
                "w-full flex-1 resize-none bg-transparent outline-none placeholder:opacity-45",
                hasCustomBg ? "text-neutral-700" : "text-muted-foreground",
                bodyClampClass,
              )}
            />
          ) : null}
        </div>
      ) : (
        <div className="flex h-full flex-col gap-1.5">
          {isOwner && isEmpty ? (
            <p
              className={cn(
                "text-xs opacity-60",
                hasCustomBg ? "text-neutral-700" : "text-muted-foreground",
              )}
            >
              Klik untuk menulis catatan...
            </p>
          ) : (
            <>
              {content.title ? (
                <h3
                  className={cn(
                    "font-semibold",
                    sizeKey === "1x1"
                      ? "line-clamp-3 text-sm"
                      : "truncate text-sm",
                    sizeKey === "2x2" && "text-base",
                  )}
                >
                  {content.title}
                </h3>
              ) : null}
              {content.body && sizeKey !== "1x1" ? (
                <p
                  className={cn(
                    "whitespace-pre-line",
                    hasCustomBg ? "text-neutral-700" : "text-muted-foreground",
                    bodyClampClass,
                  )}
                >
                  {content.body}
                </p>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
