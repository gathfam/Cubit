"use client";

import { useCallback, useRef } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { useDraggable } from "@dnd-kit/core";
import { BentoItem } from "@/types/bento";
import { cn } from "@/lib/utils";
import { useBentoStore } from "@/stores/bento-stores";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, Flip);

const SIZE_OPTIONS: Array<{ label: string; col: 1 | 2; row: 1 | 2 }> = [
  { label: "1×1", col: 1, row: 1 },
  { label: "2×1", col: 2, row: 1 },
  { label: "1×2", col: 1, row: 2 },
  { label: "2×2", col: 2, row: 2 },
];

interface BentoCardWrapperProps {
  item: BentoItem;
  isOwner: boolean;
  useExplicitGrid: boolean;
  children: React.ReactNode;
}

export default function BentoCardWrapper({
  item,
  isOwner,
  useExplicitGrid,
  children,
}: BentoCardWrapperProps) {
  const resizeItem = useBentoStore((state) => state.resizeItem);
  const removeItem = useBentoStore((state) => state.removeItem);
  const cardRef = useRef<HTMLElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    disabled: !isOwner,
  });

  const setMergedRef = useCallback(
    (node: HTMLElement | null) => {
      cardRef.current = node;
      setNodeRef(node);
    },
    [setNodeRef],
  );

  useGSAP(
    () => {
      const state = flipStateRef.current;
      if (!state) return;
      flipStateRef.current = null;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        Flip.from(state, {
          duration: 0.55,
          ease: "elastic.out(1, 0.55)",
          scale: true,
        });
      });
    },
    { scope: cardRef, dependencies: [item.col_span, item.row_span] },
  );

  function handleResize(col: 1 | 2, row: 1 | 2) {
    if (col === item.col_span && row === item.row_span) return;
    if (cardRef.current) {
      flipStateRef.current = Flip.getState(cardRef.current);
    }
    resizeItem(item.id, col, row);
  }

  const gridStyle =
    useExplicitGrid &&
    item.content.grid_x !== undefined &&
    item.content.grid_y !== undefined
      ? {
          gridColumn: `${item.content.grid_x + 1} / span ${item.col_span}`,
          gridRow: `${item.content.grid_y + 1} / span ${item.row_span}`,
        }
      : undefined;

  return (
    <article
      ref={setMergedRef}
      data-bento-card={item.id}
      style={gridStyle}
      {...(isOwner ? attributes : {})}
      {...(isOwner ? listeners : {})}
      className={cn(
        "group relative z-10",
        !useExplicitGrid &&
          (item.col_span === 2 ? "col-span-2" : "col-span-1"),
        !useExplicitGrid &&
          (item.row_span === 2 ? "row-span-2" : "row-span-1"),
        isOwner && "touch-none select-none cursor-grab active:cursor-grabbing",
        isDragging && "pointer-events-none opacity-0",
      )}
    >
      <div className="h-full w-full overflow-hidden rounded-2xl border bg-card transition-shadow">
        {children}
      </div>

      {isOwner && !isDragging ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute -bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border bg-background/95 p-1 shadow-md backdrop-blur-sm opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
        >
          {SIZE_OPTIONS.map((opt) => {
            const isActive =
              item.col_span === opt.col && item.row_span === opt.row;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleResize(opt.col, opt.row)}
                className={cn(
                  "rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {opt.label}
              </button>
            );
          })}

          <button
            type="button"
            aria-label="Hapus kartu"
            onClick={() => removeItem(item.id)}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
          </button>
        </div>
      ) : null}
    </article>
  );
}
