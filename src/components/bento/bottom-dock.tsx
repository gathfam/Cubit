"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { BentoItemType } from "@/types/bento";
import { cn } from "@/lib/utils";
import { PreviewMode, useBentoStore } from "@/stores/bento-stores";
import type { SaveStatus } from "@/hooks/use-bento-autosave";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  AiLaptopIcon,
  Image01Icon,
  Link01Icon,
  SmartPhone01Icon,
  TextFontIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";

const PALETTE_ITEMS: Array<{
  type: BentoItemType;
  label: string;
  icon: typeof Link01Icon;
}> = [
  { type: "social", label: "Link", icon: Link01Icon },
  { type: "text", label: "Teks", icon: TextFontIcon },
  { type: "image", label: "Gambar", icon: Image01Icon },
];

function PaletteButton({
  type,
  label,
  icon,
  onAdd,
}: {
  type: BentoItemType;
  label: string;
  icon: typeof Link01Icon;
  onAdd: (type: BentoItemType) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { fromPalette: true, type },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={() => onAdd(type)}
      {...attributes}
      {...listeners}
      className={cn(
        "inline-flex touch-none cursor-grab items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors hover:bg-primary/10 hover:text-primary active:cursor-grabbing",
        isDragging && "opacity-50",
      )}
    >
      <HugeiconsIcon icon={icon} className="size-3.5" />
      <span>{label}</span>
    </button>
  );
}

export const DOCK_CANCEL_DROPZONE_ID = "bottom-dock-cancel";

const SAVE_STATUS_UI: Record<
  SaveStatus,
  { label: string; badgeClass: string }
> = {
  idle: {
    label: "✓ Tersimpan",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  saved: {
    label: "✓ Tersimpan",
    badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  dirty: {
    label: "● Belum disimpan",
    badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  saving: {
    label: "⏳ Menyimpan...",
    badgeClass: "bg-primary/10 text-primary",
  },
  error: {
    label: "⚠ Gagal simpan",
    badgeClass: "bg-destructive/10 text-destructive",
  },
};

export function BottomDock({
  profileId,
  isPaletteDragging = false,
  saveStatus = "saved",
}: {
  profileId: string;
  isPaletteDragging?: boolean;
  saveStatus?: SaveStatus;
}) {
  const addItem = useBentoStore((state) => state.addItem);
  const previewMode = useBentoStore((state) => state.previewMode);
  const setPreviewMode = useBentoStore((state) => state.setPreviewMode);
  const isVisitorPreview = useBentoStore((state) => state.isVisitorPreview);
  const toggleVisitorPreview = useBentoStore(
    (state) => state.toggleVisitorPreview,
  );
  const statusUi = SAVE_STATUS_UI[saveStatus];

  const { setNodeRef: setCancelRef, isOver: isOverCancel } = useDroppable({
    id: DOCK_CANCEL_DROPZONE_ID,
    disabled: !isPaletteDragging,
  });

  const previewOptions: Array<{
    mode: PreviewMode;
    label: string;
    icon: typeof AiLaptopIcon;
  }> = [
    { mode: "desktop", label: "Preview Desktop", icon: AiLaptopIcon },
    { mode: "mobile", label: "Preview Mobile", icon: SmartPhone01Icon },
  ];

  return (
    <aside
      ref={setCancelRef}
      aria-label="Dock elemen playground"
      className={cn(
        "fixed bottom-5 left-1/2 z-40 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1.5 rounded-full border bg-background/90 px-2.5 py-1.5 shadow-lg backdrop-blur-md transition-all",
        isPaletteDragging &&
          !isOverCancel &&
          "border-dashed border-destructive/60 bg-destructive/5",
        isPaletteDragging &&
          isOverCancel &&
          "scale-105 border-destructive bg-destructive/15 ring-2 ring-destructive/40",
      )}
    >
      {isPaletteDragging ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-full bg-background/95 px-5 text-xs font-medium text-destructive">
          {isOverCancel
            ? "Lepas di sini untuk membatalkan"
            : "Seret ke sini untuk membatalkan"}
        </div>
      ) : null}

      <div
        className={cn(
          "flex items-center gap-0.5 transition-opacity",
          isVisitorPreview && "pointer-events-none opacity-40",
          isPaletteDragging && "invisible pointer-events-none",
        )}
      >
        {PALETTE_ITEMS.map((item) => (
          <PaletteButton
            key={item.type}
            type={item.type}
            label={item.label}
            icon={item.icon}
            onAdd={(type) => addItem(type, profileId)}
          />
        ))}
      </div>

      <div
        className={cn("h-5 w-px bg-border", isPaletteDragging && "invisible")}
        aria-hidden="true"
      />

      <div
        className={cn(
          "flex items-center gap-0.5",
          isPaletteDragging && "invisible pointer-events-none",
        )}
      >
        <div className="hidden items-center gap-0.5 sm:flex">
          {previewOptions.map((opt) => {
            const active = previewMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                aria-label={opt.label}
                title={opt.label}
                onClick={() => setPreviewMode(opt.mode)}
                className={cn(
                  "rounded-full p-1.5 transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <HugeiconsIcon icon={opt.icon} className="size-3.5" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={
            isVisitorPreview
              ? "Kembali ke mode edit"
              : "Preview tampilan pengunjung"
          }
          title={
            isVisitorPreview
              ? "Kembali ke mode edit"
              : "Preview tampilan pengunjung"
          }
          onClick={toggleVisitorPreview}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium transition-colors",
            isVisitorPreview
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <HugeiconsIcon icon={ViewIcon} className="size-3.5" />
          <span className="hidden md:inline">
            {isVisitorPreview ? "View Mode" : "View"}
          </span>
        </button>
      </div>

      <div
        className={cn(
          "hidden h-5 w-px bg-border sm:block",
          isPaletteDragging && "invisible",
        )}
        aria-hidden="true"
      />

      <span
        className={cn(
          "whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium",
          statusUi.badgeClass,
          isPaletteDragging && "invisible",
        )}
      >
        {statusUi.label}
      </span>
    </aside>
  );
}
