"use client";

import { useState } from "react";
import { TextAlign, TextContent } from "@/types/bento";
import { cn } from "@/lib/utils";
import { TEXT_COLOR_PRESETS } from "@/lib/bento/constants";
import { useBentoStore } from "@/stores/bento-stores";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
} from "@hugeicons/core-free-icons";

interface TextCardProps {
  itemId: string;
  content: TextContent;
  col_span: 1 | 2;
  row_span: 1 | 2;
  isOwner: boolean;
}

type SizeKey = "1x1" | "2x1" | "1x2" | "2x2";

const ALIGN_OPTIONS: Array<{
  value: TextAlign;
  label: string;
  icon: typeof TextAlignLeftIcon;
}> = [
  { value: "left", label: "Rata kiri", icon: TextAlignLeftIcon },
  { value: "center", label: "Rata tengah", icon: TextAlignCenterIcon },
  { value: "right", label: "Rata kanan", icon: TextAlignRightIcon },
];

const ALIGN_CLASS: Record<TextAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const SIZE_TYPOGRAPHY: Record<
  SizeKey,
  {
    padding: string;
    title: string;
    body: string;
    bodyOnly: string;
    editTitle: string;
    editBody: string;
  }
> = {
  "1x1": {
    padding: "p-3.5",
    title: "text-sm font-semibold leading-snug line-clamp-1",
    body: "text-xs leading-snug line-clamp-3",
    bodyOnly: "text-xs leading-snug line-clamp-4",
    editTitle: "text-sm font-semibold",
    editBody: "text-xs leading-snug",
  },
  "2x1": {
    padding: "p-4",
    title: "text-base font-semibold leading-snug line-clamp-1",
    body: "text-sm leading-snug line-clamp-2",
    bodyOnly: "text-sm leading-snug line-clamp-3",
    editTitle: "text-base font-semibold",
    editBody: "text-sm leading-snug",
  },
  "1x2": {
    padding: "p-4",
    title: "text-lg font-bold leading-snug line-clamp-2",
    body: "text-sm leading-relaxed line-clamp-7",
    bodyOnly: "text-sm leading-relaxed line-clamp-9",
    editTitle: "text-lg font-bold",
    editBody: "text-sm leading-relaxed",
  },
  "2x2": {
    padding: "p-5",
    title: "text-2xl font-bold leading-tight tracking-tight line-clamp-2",
    body: "text-base leading-relaxed line-clamp-6",
    bodyOnly: "text-base leading-relaxed line-clamp-8",
    editTitle: "text-2xl font-bold tracking-tight",
    editBody: "text-base leading-relaxed",
  },
};

function getTitleOnlyClass(sizeKey: SizeKey, titleText: string): string {
  const len = titleText.trim().length;
  switch (sizeKey) {
    case "1x1":
      if (len <= 10)
        return "font-heading text-3xl font-extrabold leading-[1.08] tracking-tight line-clamp-2";
      if (len <= 24)
        return "font-heading text-2xl font-bold leading-[1.12] tracking-tight line-clamp-3";
      return "font-heading text-lg font-bold leading-snug tracking-tight line-clamp-3";
    case "2x1":
      if (len <= 14)
        return "font-heading text-4xl font-extrabold leading-[1.05] tracking-tight line-clamp-2";
      if (len <= 32)
        return "font-heading text-3xl font-bold leading-[1.1] tracking-tight line-clamp-2";
      return "font-heading text-xl font-bold leading-snug tracking-tight line-clamp-3";
    case "1x2":
      if (len <= 12)
        return "font-heading text-4xl font-extrabold leading-[1.08] tracking-tight line-clamp-4";
      if (len <= 30)
        return "font-heading text-3xl font-bold leading-[1.12] tracking-tight line-clamp-5";
      return "font-heading text-2xl font-bold leading-snug tracking-tight line-clamp-6";
    case "2x2":
      if (len <= 14)
        return "font-heading text-6xl font-extrabold leading-[1.02] tracking-tight line-clamp-3";
      if (len <= 30)
        return "font-heading text-5xl font-extrabold leading-[1.06] tracking-tight line-clamp-4";
      if (len <= 55)
        return "font-heading text-4xl font-bold leading-[1.1] tracking-tight line-clamp-4";
      return "font-heading text-3xl font-bold leading-tight tracking-tight line-clamp-5";
  }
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
  const sizeKey: SizeKey = `${col_span}x${row_span}`;
  const typo = SIZE_TYPOGRAPHY[sizeKey];

  const hasCustomBg =
    Boolean(content.bg_color) &&
    content.bg_color?.toUpperCase() !== "#FFFFFF";

  const surfaceStyle = hasCustomBg
    ? { backgroundColor: content.bg_color, color: "#171717" }
    : undefined;

  const hasTitle = Boolean(content.title.trim());
  const hasBody = Boolean(content.body.trim());
  const isTitleOnly = hasTitle && !hasBody;
  const isEmpty = !hasTitle && !hasBody;
  const align: TextAlign = content.text_align ?? "left";
  const alignClass = ALIGN_CLASS[align];

  return (
    <div className="relative h-full w-full">
      {isOwner ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "absolute -top-3.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-lg border bg-background/95 px-1.5 py-1 shadow-md backdrop-blur-sm opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100",
            isEditing && "opacity-100",
          )}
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
                  "size-3 rounded-full border border-black/15 transition-transform",
                  active && "scale-110 ring-2 ring-primary ring-offset-1",
                )}
              />
            );
          })}

          <span className="mx-0.5 h-3 w-px bg-border" aria-hidden="true" />

          {ALIGN_OPTIONS.map((opt) => {
            const active = align === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-label={opt.label}
                title={opt.label}
                aria-pressed={active}
                onClick={() =>
                  updateItemContent(itemId, {
                    ...content,
                    text_align: opt.value,
                  })
                }
                className={cn(
                  "rounded-full p-0.5 transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <HugeiconsIcon icon={opt.icon} className="size-3" />
              </button>
            );
          })}
        </div>
      ) : null}

      <div
        style={surfaceStyle}
        onClick={() => {
          if (isOwner && !isEditing) setIsEditing(true);
        }}
        className={cn(
          "flex h-full w-full flex-col justify-between gap-2 overflow-hidden rounded-2xl",
          typo.padding,
        )}
      >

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
              "w-full bg-transparent outline-none placeholder:opacity-45",
              typo.editTitle,
              alignClass,
            )}
          />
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
              typo.editBody,
              alignClass,
            )}
          />
        </div>
      ) : isOwner && isEmpty ? (
        <div className="flex h-full flex-col justify-center">
          <p
            className={cn(
              "opacity-60",
              sizeKey === "2x2" ? "text-sm" : "text-xs",
              hasCustomBg ? "text-neutral-700" : "text-muted-foreground",
              alignClass,
            )}
          >
            Klik untuk menulis catatan...
          </p>
        </div>
      ) : isTitleOnly ? (
        <div className="flex h-full w-full items-center">
          <h3
            className={cn(
              "w-full break-words",
              getTitleOnlyClass(sizeKey, content.title),
              alignClass,
            )}
          >
            {content.title}
          </h3>
        </div>
      ) : (
        <div className="flex h-full flex-col gap-1.5">
          {hasTitle ? (
            <h3
              className={cn("font-heading break-words", typo.title, alignClass)}
            >
              {content.title}
            </h3>
          ) : null}
          {hasBody ? (
            <p
              className={cn(
                "whitespace-pre-line break-words",
                hasCustomBg ? "text-neutral-700" : "text-muted-foreground",
                hasTitle ? typo.body : typo.bodyOnly,
                alignClass,
              )}
            >
              {content.body}
            </p>
          ) : null}
        </div>
      )}
      </div>
    </div>
  );
}
