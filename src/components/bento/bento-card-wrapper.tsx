"use client";

import { useCallback, useRef, useState } from "react";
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

const POP_PARTICLES: Array<{
  angle: number;
  distFactor: number;
  size: number;
  hollow: boolean;
  delay: number;
}> = [
  { angle: 12, distFactor: 1.05, size: 10, hollow: false, delay: 0 },
  { angle: 50, distFactor: 0.88, size: 12, hollow: true, delay: 0.015 },
  { angle: 88, distFactor: 1.15, size: 7, hollow: false, delay: 0.01 },
  { angle: 126, distFactor: 0.95, size: 11, hollow: true, delay: 0.02 },
  { angle: 162, distFactor: 1.18, size: 8, hollow: false, delay: 0 },
  { angle: 198, distFactor: 0.85, size: 13, hollow: true, delay: 0.025 },
  { angle: 234, distFactor: 1.12, size: 7, hollow: false, delay: 0.01 },
  { angle: 270, distFactor: 0.92, size: 10, hollow: true, delay: 0.015 },
  { angle: 306, distFactor: 1.2, size: 9, hollow: false, delay: 0.005 },
  { angle: 340, distFactor: 0.82, size: 6, hollow: true, delay: 0.02 },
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
  const [isDeleting, setIsDeleting] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const cardBodyRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
    disabled: !isOwner || isDeleting,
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

  useGSAP(
    () => {
      if (!isDeleting || !cardRef.current || !cardBodyRef.current) return;

      const rect = cardRef.current.getBoundingClientRect();
      const baseRadius = Math.max(
        44,
        Math.min(rect.width, rect.height) * 0.55 + 18,
      );
      const ringEl =
        cardRef.current.querySelector<HTMLElement>("[data-pop-ring]");
      const particleEls = cardRef.current.querySelectorAll<HTMLElement>(
        "[data-pop-particle]",
      );

      const tl = gsap.timeline({
        onComplete: () => removeItem(item.id),
      });

      tl.to(
        cardBodyRef.current,
        {
          scale: 1.08,
          rotate: -1.5,
          duration: 0.11,
          ease: "back.out(2.6)",
        },
        0,
      );

      tl.to(
        cardBodyRef.current,
        {
          scale: 1.18,
          opacity: 0,
          duration: 0.11,
          ease: "power2.out",
        },
        0.1,
      );

      if (ringEl) {
        tl.fromTo(
          ringEl,
          { scale: 0.35, opacity: 0.9 },
          { scale: 1.55, opacity: 0, duration: 0.28, ease: "power2.out" },
          0.1,
        );
      }

      particleEls.forEach((el, idx) => {
        const p = POP_PARTICLES[idx];
        if (!p) return;
        const rad = (p.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * baseRadius * p.distFactor;
        const ty = Math.sin(rad) * baseRadius * p.distFactor;

        tl.fromTo(
          el,
          { x: 0, y: 0 },
          { x: tx, y: ty, duration: 0.32, ease: "power3.out" },
          0.1 + p.delay,
        );
        tl.fromTo(
          el,
          { scale: 0.2, opacity: 0 },
          {
            keyframes: [
              { scale: 1.15, opacity: 1, duration: 0.07, ease: "power2.out" },
              { scale: 0, opacity: 0, duration: 0.25, ease: "power2.in" },
            ],
          },
          0.1 + p.delay,
        );
      });
    },
    { scope: cardRef, dependencies: [isDeleting, item.id, removeItem] },
  );

  function handleResize(col: 1 | 2, row: 1 | 2) {
    if (col === item.col_span && row === item.row_span) return;
    if (cardRef.current) {
      flipStateRef.current = Flip.getState(cardRef.current);
    }
    resizeItem(item.id, col, row);
  }

  function handleDelete() {
    if (isDeleting) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      removeItem(item.id);
      return;
    }
    setIsDeleting(true);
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
        "group relative z-10 hover:z-30 focus-within:z-30",
        !useExplicitGrid &&
          (item.col_span === 2 ? "col-span-2" : "col-span-1"),
        !useExplicitGrid &&
          (item.row_span === 2 ? "row-span-2" : "row-span-1"),
        isOwner && "touch-none select-none cursor-grab active:cursor-grabbing",
        isDragging && "pointer-events-none opacity-0",
        isDeleting && "pointer-events-none z-30",
      )}
    >
      <div
        ref={cardBodyRef}
        className="relative h-full w-full rounded-2xl border bg-card transition-shadow"
      >
        {children}
      </div>

      {isDeleting ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
        >
          <span
            data-pop-ring
            className="absolute aspect-square h-[70%] rounded-full border-2 border-primary/70 bg-primary/10"
          />
          {POP_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              data-pop-particle
              style={{ width: p.size, height: p.size }}
              className={cn(
                "absolute rounded-full",
                p.hollow
                  ? "border-2 border-primary/80 bg-background/70"
                  : "bg-primary/75",
              )}
            />
          ))}
        </div>
      ) : null}

      {isOwner && !isDragging && !isDeleting ? (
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
            disabled={isDeleting}
            onClick={handleDelete}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
          </button>
        </div>
      ) : null}
    </article>
  );
}
