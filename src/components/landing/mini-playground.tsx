"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import {
  DndContext,
  DragMoveEvent,
  DragOverlay,
  DragStartEvent,
  Modifier,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { getEventCoordinates } from "@dnd-kit/utilities";
import {
  GridRect,
  ensureGridPositions,
  findBestPhysicalPlacement,
  isAreaFree,
} from "@/lib/bento/grid-engine";
import {
  DEFAULT_ROW_HEIGHT_PX,
  readGridMetrics,
} from "@/lib/bento/grid-metrics";
import { BentoItem, SocialPlatform } from "@/types/bento";
import { cn } from "@/lib/utils";
import { PinchedDragCard } from "@/components/bento/pinched-drag-card";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  GithubIcon,
  InstagramIcon,
  Link01Icon,
  Linkedin02Icon,
  NewTwitterIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, Flip);

const MAX_ROWS = 3;

const MOBILE_CARD_IDS = new Set([
  "demo-note-1",
  "demo-github",
  "demo-instagram",
  "demo-web",
]);

const DEMO_PLAYGROUND_ITEMS: BentoItem[] = [
  {
    id: "demo-note-1",
    user_id: "demo",
    type: "text",
    position_order: 0,
    col_span: 2,
    row_span: 1,
    content: {
      title: "Halo, aku Raka",
      body: "Product designer & frontend dev. Suka bikin antarmuka yang rapi.",
      bg_color: "#F3E8FF",
      grid_x: 0,
      grid_y: 0,
    },
  },
  {
    id: "demo-github",
    user_id: "demo",
    type: "social",
    position_order: 2,
    col_span: 1,
    row_span: 1,
    content: {
      platform: "github",
      url: "https://github.com/rakadev",
      username: "rakadev",
      grid_x: 2,
      grid_y: 0,
    },
  },
  {
    id: "demo-linkedin",
    user_id: "demo",
    type: "social",
    position_order: 3,
    col_span: 1,
    row_span: 2,
    content: {
      platform: "linkedin",
      url: "https://linkedin.com/in/raka-pratama",
      username: "raka-pratama",
      grid_x: 3,
      grid_y: 0,
    },
  },
  {
    id: "demo-instagram",
    user_id: "demo",
    type: "social",
    position_order: 4,
    col_span: 1,
    row_span: 1,
    content: {
      platform: "instagram",
      url: "https://instagram.com/raka.visual",
      username: "raka.visual",
      grid_x: 0,
      grid_y: 1,
    },
  },
  {
    id: "demo-note-2",
    user_id: "demo",
    type: "text",
    position_order: 5,
    col_span: 2,
    row_span: 1,
    content: {
      title: "Sedang membangun Cubit",
      body: "Portofolio modular yang bisa disusun seperti balok.",
      bg_color: "#FEF9C3",
      grid_x: 1,
      grid_y: 1,
    },
  },
  {
    id: "demo-web",
    user_id: "demo",
    type: "social",
    position_order: 8,
    col_span: 1,
    row_span: 1,
    content: {
      platform: "custom",
      url: "https://cubit.app",
      username: "",
      custom_title: "Portfolio",
      grid_x: 0,
      grid_y: 2,
    },
  },
];

function withBoundedPos(
  item: BentoItem,
  x: number,
  y: number,
  cols: number,
): BentoItem {
  return {
    ...item,
    position_order: y * cols + x,
    content: {
      ...item.content,
      grid_x: x,
      grid_y: y,
    },
  } as BentoItem;
}

/**
 * Resolves a collision-free placement strictly within `cols × maxRows`.
 * Returns `null` if any card cannot fit inside `maxRows` so the grid never expands.
 */
function resolveBoundedGridPlacement(
  items: BentoItem[],
  movedItem: BentoItem,
  targetX: number,
  targetY: number,
  cols: number,
  maxRows: number,
): BentoItem[] | null {
  const maxX = Math.max(0, cols - movedItem.col_span);
  const maxY = Math.max(0, maxRows - movedItem.row_span);
  const clampedX = Math.max(0, Math.min(maxX, targetX));
  const clampedY = Math.max(0, Math.min(maxY, targetY));

  const placed: GridRect[] = [
    {
      x: clampedX,
      y: clampedY,
      w: movedItem.col_span,
      h: movedItem.row_span,
    },
  ];
  const result: BentoItem[] = [
    withBoundedPos(movedItem, clampedX, clampedY, cols),
  ];

  const sortedOthers = items
    .filter((i) => i.id !== movedItem.id)
    .sort((a, b) => {
      const areaDiff = b.col_span * b.row_span - a.col_span * a.row_span;
      if (areaDiff !== 0) return areaDiff;
      const ay = a.content.grid_y ?? 0;
      const by = b.content.grid_y ?? 0;
      if (ay !== by) return ay - by;
      return (a.content.grid_x ?? 0) - (b.content.grid_x ?? 0);
    });

  for (const other of sortedOthers) {
    const w = other.col_span;
    const h = other.row_span;
    const ox = Math.max(0, Math.min(cols - w, other.content.grid_x ?? 0));
    const oy = Math.max(0, Math.min(maxRows - h, other.content.grid_y ?? 0));

    let chosen: { x: number; y: number } | null = null;
    if (oy + h <= maxRows && isAreaFree(placed, ox, oy, w, h, cols)) {
      chosen = { x: ox, y: oy };
    } else {
      let bestDistSq = Number.POSITIVE_INFINITY;
      for (let cy = 0; cy <= maxRows - h; cy++) {
        for (let cx = 0; cx <= cols - w; cx++) {
          if (!isAreaFree(placed, cx, cy, w, h, cols)) continue;
          const distSq = (cx - ox) ** 2 + (cy - oy) ** 2;
          if (distSq < bestDistSq) {
            bestDistSq = distSq;
            chosen = { x: cx, y: cy };
          }
        }
      }
    }

    if (!chosen) return null;

    placed.push({ x: chosen.x, y: chosen.y, w, h });
    result.push(withBoundedPos(other, chosen.x, chosen.y, cols));
  }

  return result.sort((a, b) => a.position_order - b.position_order);
}

const DEMO_PLATFORM_META: Record<
  SocialPlatform,
  { label: string; icon: typeof GithubIcon; badgeClass: string }
> = {
  github: {
    label: "GitHub",
    icon: GithubIcon,
    badgeClass: "bg-zinc-900 text-white",
  },
  linkedin: {
    label: "LinkedIn",
    icon: Linkedin02Icon,
    badgeClass: "bg-[#0A66C2] text-white",
  },
  instagram: {
    label: "Instagram",
    icon: InstagramIcon,
    badgeClass:
      "bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white",
  },
  twitter: {
    label: "X / Twitter",
    icon: NewTwitterIcon,
    badgeClass: "bg-black text-white",
  },
  youtube: {
    label: "YouTube",
    icon: YoutubeIcon,
    badgeClass: "bg-[#FF0000] text-white",
  },
  custom: {
    label: "Link",
    icon: Link01Icon,
    badgeClass: "bg-muted text-foreground border",
  },
};

function DemoCardSurface({ item }: { item: BentoItem }) {
  if (item.type === "text") {
    const hasCustomBg =
      Boolean(item.content.bg_color) &&
      item.content.bg_color?.toUpperCase() !== "#FFFFFF";
    return (
      <div
        style={
          hasCustomBg
            ? { backgroundColor: item.content.bg_color, color: "#171717" }
            : undefined
        }
        className="flex h-full w-full flex-col justify-between gap-1.5 overflow-hidden rounded-2xl p-4"
      >
        <h3 className="font-heading line-clamp-1 text-base font-semibold leading-snug">
          {item.content.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-snug text-neutral-700">
          {item.content.body}
        </p>
      </div>
    );
  }

  if (item.type === "social") {
    const meta = DEMO_PLATFORM_META[item.content.platform];
    const title = item.content.custom_title || meta.label;
    const subtitle = item.content.username
      ? `@${item.content.username}`
      : item.content.url.replace(/^https?:\/\//, "");
    const sizeKey = `${item.col_span}x${item.row_span}` as const;

    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl p-4">
        {sizeKey === "1x1" ? (
          <div className="relative flex h-full w-full items-center justify-center">
            <div
              className={cn(
                "flex size-12 items-center justify-center rounded-2xl shadow-xs",
                meta.badgeClass,
              )}
            >
              <HugeiconsIcon icon={meta.icon} className="size-6" />
            </div>
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              className="absolute right-0 bottom-0 size-4 text-muted-foreground/70"
            />
          </div>
        ) : sizeKey === "1x2" ? (
          <div className="flex h-full w-full flex-col justify-between">
            <div className="flex flex-col gap-2.5">
              <div
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl shadow-xs",
                  meta.badgeClass,
                )}
              >
                <HugeiconsIcon icon={meta.icon} className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {subtitle}
                </p>
              </div>
            </div>
            <span className="inline-flex w-full items-center justify-center gap-1 rounded-full border bg-background px-3 py-1.5 text-xs font-medium">
              Kunjungi
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </span>
          </div>
        ) : (
          <div className="flex h-full items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl shadow-xs",
                  meta.badgeClass,
                )}
              >
                <HugeiconsIcon icon={meta.icon} className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {subtitle}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
}

function DraggableDemoCard({ item }: { item: BentoItem }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.id,
  });

  const gridStyle =
    item.content.grid_x !== undefined && item.content.grid_y !== undefined
      ? {
          gridColumn: `${item.content.grid_x + 1} / span ${item.col_span}`,
          gridRow: `${item.content.grid_y + 1} / span ${item.row_span}`,
        }
      : undefined;

  return (
    <article
      ref={setNodeRef}
      data-bento-card={item.id}
      style={gridStyle}
      onCopy={(e) => e.preventDefault()}
      {...attributes}
      {...listeners}
      className={cn(
        "relative z-10 cursor-grab touch-none select-none rounded-2xl active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]",
        isDragging && "pointer-events-none opacity-0",
      )}
    >
      <div className="relative h-full w-full rounded-2xl border bg-card transition-shadow hover:shadow-sm">
        <DemoCardSurface item={item} />
      </div>
    </article>
  );
}

export function MiniPlayground() {
  const [items, setItems] = useState<BentoItem[]>(DEMO_PLAYGROUND_ITEMS);
  const [isDesktop, setIsDesktop] = useState(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [activeCardRect, setActiveCardRect] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [hoverTarget, setHoverTarget] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [dragSnapshot, setDragSnapshot] = useState<BentoItem[] | null>(null);
  const [lastDropped, setLastDropped] = useState<{
    id: string;
    seq: number;
  } | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const markPositionedRef = useRef(false);
  const dropSeqRef = useRef(0);
  const activatorCoordsRef = useRef<{ x: number; y: number } | null>(null);
  const grabOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const lastCellKeyRef = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const cols = isDesktop ? 4 : 2;

  const visibleItems = useMemo(
    () =>
      isDesktop ? items : items.filter((item) => MOBILE_CARD_IDS.has(item.id)),
    [isDesktop, items],
  );

  const baseItems = useMemo(
    () => ensureGridPositions(visibleItems, cols),
    [visibleItems, cols],
  );

  const renderedItems = useMemo(() => {
    if (activeCardId && hoverTarget && dragSnapshot) {
      const dragged = dragSnapshot.find((i) => i.id === activeCardId);
      if (dragged) {
        return (
          resolveBoundedGridPlacement(
            dragSnapshot,
            dragged,
            hoverTarget.x,
            hoverTarget.y,
            cols,
            MAX_ROWS,
          ) ?? baseItems
        );
      }
    }
    return baseItems;
  }, [activeCardId, baseItems, cols, dragSnapshot, hoverTarget]);

  const dragModifiers = useMemo<Modifier[]>(() => {
    const restrictToGridBounds: Modifier = ({
      draggingNodeRect,
      transform,
    }) => {
      const gridEl = gridRef.current;
      if (!gridEl || !draggingNodeRect) return transform;
      const bounds = gridEl.getBoundingClientRect();
      const minX = bounds.left - draggingNodeRect.left;
      const maxX = bounds.right - draggingNodeRect.right;
      const minY = bounds.top - draggingNodeRect.top;
      const maxY = bounds.bottom - draggingNodeRect.bottom;

      return {
        ...transform,
        x:
          maxX < minX
            ? minX
            : Math.min(Math.max(transform.x, minX), maxX),
        y:
          maxY < minY
            ? minY
            : Math.min(Math.max(transform.y, minY), maxY),
      };
    };
    return [restrictToGridBounds];
  }, []);

  useGSAP(
    () => {
      const state = flipStateRef.current;
      if (!state) return;
      flipStateRef.current = null;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      Flip.from(state, {
        duration: 0.32,
        ease: "power3.out",
        absolute: false,
        overwrite: true,
      });
    },
    { scope: gridRef, dependencies: [hoverTarget] },
  );

  useGSAP(
    () => {
      if (!lastDropped || !gridRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const el = gridRef.current.querySelector<HTMLElement>(
        `[data-bento-card="${lastDropped.id}"]`,
      );
      if (!el) return;

      gsap.fromTo(
        el,
        { scale: 0.9 },
        {
          scale: 1,
          duration: 0.55,
          ease: "elastic.out(1.15, 0.45)",
          clearProps: "transform",
          overwrite: "auto",
        },
      );
    },
    { scope: gridRef, dependencies: [lastDropped] },
  );

  function computeCellFromPointer(
    pointerX: number,
    pointerY: number,
    spanCol: number,
    spanRow: number,
    excludeId: string,
  ): { x: number; y: number } | null {
    const gridEl = gridRef.current;
    if (!gridEl) return null;

    const rect = gridEl.getBoundingClientRect();
    const metrics = readGridMetrics(gridEl, cols);
    const stepX = metrics.cellWidth + metrics.colGap;
    const stepY = metrics.rowHeight + metrics.rowGap;
    const originX = rect.left + metrics.borderLeft + metrics.padLeft;
    const originY = rect.top + metrics.borderTop + metrics.padTop;

    const maxY = Math.max(0, MAX_ROWS - spanRow);
    const cursorCol = Math.max(
      0,
      Math.min(cols - 1, Math.floor((pointerX - originX) / stepX)),
    );
    const cursorRow = Math.max(
      0,
      Math.min(MAX_ROWS - 1, Math.floor((pointerY - originY) / stepY)),
    );

    const idealX = Math.max(
      0,
      Math.min(
        Math.max(0, cols - spanCol),
        (pointerX - grabOffsetRef.current.x - originX) / stepX,
      ),
    );
    const idealY = Math.max(
      0,
      Math.min(maxY, (pointerY - grabOffsetRef.current.y - originY) / stepY),
    );

    const otherItems = (dragSnapshot ?? baseItems).filter(
      (i) => i.id !== excludeId,
    );
    const best = findBestPhysicalPlacement(
      otherItems,
      spanCol,
      spanRow,
      cols,
      cursorCol,
      cursorRow,
      idealX,
      idealY,
    );

    return {
      x: Math.max(0, Math.min(Math.max(0, cols - spanCol), best.x)),
      y: Math.max(0, Math.min(maxY, best.y)),
    };
  }

  function captureFlipSnapshot() {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    const targets = gridEl.querySelectorAll("[data-bento-card]");
    if (targets.length > 0) {
      flipStateRef.current = Flip.getState(targets);
    }
  }

  function handleDragStart(event: DragStartEvent) {
    const coords = getEventCoordinates(event.activatorEvent);
    activatorCoordsRef.current = coords;
    setDragSnapshot(baseItems);
    lastCellKeyRef.current = null;

    const cardId = String(event.active.id);
    const card = baseItems.find((i) => i.id === cardId);
    const cardEl = gridRef.current?.querySelector<HTMLElement>(
      `[data-bento-card="${cardId}"]`,
    );
    const domRect = cardEl?.getBoundingClientRect() ?? null;
    const initialRect = domRect ?? event.active.rect.current.initial;

    const metrics = gridRef.current
      ? readGridMetrics(gridRef.current, cols)
      : null;
    const colSpan = card?.col_span ?? 1;
    const rowSpan = card?.row_span ?? 1;
    const gridX = card?.content.grid_x ?? 0;
    const gridY = card?.content.grid_y ?? 0;
    const expectedWidth = metrics
      ? metrics.getSpanWidth(gridX, colSpan)
      : 160;
    const expectedHeight = metrics
      ? metrics.getSpanHeight(gridY, rowSpan)
      : DEFAULT_ROW_HEIGHT_PX * rowSpan;

    const measuredWidth =
      domRect && domRect.width > 0 ? domRect.width : expectedWidth;
    const measuredHeight =
      domRect && domRect.height > 0 ? domRect.height : expectedHeight;

    if (coords && initialRect) {
      grabOffsetRef.current = {
        x: coords.x - initialRect.left,
        y: coords.y - initialRect.top,
      };
    } else {
      grabOffsetRef.current = { x: 0, y: 0 };
    }

    setActiveCardRect({ width: measuredWidth, height: measuredHeight });
    setActiveCardId(cardId);
    const initialCell = {
      x: card?.content.grid_x ?? 0,
      y: Math.min(Math.max(0, MAX_ROWS - rowSpan), card?.content.grid_y ?? 0),
    };
    setHoverTarget(initialCell);
    lastCellKeyRef.current = `${initialCell.x},${initialCell.y}`;
  }

  function handleDragMove(event: DragMoveEvent) {
    if (!activatorCoordsRef.current || !dragSnapshot) return;

    const draggedCard = dragSnapshot.find(
      (i) => i.id === String(event.active.id),
    );
    if (!draggedCard) return;

    const pointerX = activatorCoordsRef.current.x + event.delta.x;
    const pointerY = activatorCoordsRef.current.y + event.delta.y;

    const cell = computeCellFromPointer(
      pointerX,
      pointerY,
      draggedCard.col_span,
      draggedCard.row_span,
      draggedCard.id,
    );
    if (!cell) return;

    const nextLayout = resolveBoundedGridPlacement(
      dragSnapshot,
      draggedCard,
      cell.x,
      cell.y,
      cols,
      MAX_ROWS,
    );
    if (!nextLayout) return;

    const key = `${cell.x},${cell.y}`;
    if (lastCellKeyRef.current !== key) {
      captureFlipSnapshot();
      lastCellKeyRef.current = key;
      setHoverTarget(cell);
    }
  }

  function clearDragState() {
    setActiveCardId(null);
    setActiveCardRect(null);
    setHoverTarget(null);
    setDragSnapshot(null);
    lastCellKeyRef.current = null;
    activatorCoordsRef.current = null;
  }

  function handleDragCancel() {
    clearDragState();
  }

  function handleDragEnd() {
    const target = hoverTarget;
    const cardId = activeCardId;
    const snapshot = dragSnapshot;

    clearDragState();

    if (!target || !cardId || !snapshot) return;

    const dragged = snapshot.find((i) => i.id === cardId);
    if (!dragged) return;

    const placed = resolveBoundedGridPlacement(
      snapshot,
      dragged,
      target.x,
      target.y,
      cols,
      MAX_ROWS,
    );
    if (!placed) return;

    const placedMap = new Map(placed.map((item) => [item.id, item]));
    setItems((prev) => prev.map((item) => placedMap.get(item.id) ?? item));
    dropSeqRef.current += 1;
    setLastDropped({ id: cardId, seq: dropSeqRef.current });
  }

  const activeItem = activeCardId
    ? (dragSnapshot ?? baseItems).find((i) => i.id === activeCardId) ?? null
    : null;

  const isAnyDragging = Boolean(activeCardId);

  const activeSpan = activeItem
    ? { col: activeItem.col_span, row: activeItem.row_span }
    : { col: 1, row: 1 };

  useGSAP(
    () => {
      if (
        !isAnyDragging ||
        !hoverTarget ||
        !markRef.current ||
        !gridRef.current
      ) {
        markPositionedRef.current = false;
        return;
      }

      const metrics = readGridMetrics(gridRef.current, cols);
      const x = metrics.getCellX(hoverTarget.x);
      const y = metrics.getCellY(hoverTarget.y);
      const width = metrics.getSpanWidth(hoverTarget.x, activeSpan.col);
      const height = metrics.getSpanHeight(hoverTarget.y, activeSpan.row);

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (!markPositionedRef.current) {
        markPositionedRef.current = true;
        gsap.set(markRef.current, { x, y, width, height });
        if (!reduced) {
          gsap.fromTo(
            markRef.current,
            { scale: 0.88, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.3,
              ease: "back.out(1.7)",
              overwrite: "auto",
            },
          );
        }
      } else if (reduced) {
        gsap.set(markRef.current, { x, y, width, height });
      } else {
        gsap.to(markRef.current, {
          x,
          y,
          width,
          height,
          duration: 0.34,
          ease: "back.out(1.5)",
          overwrite: "auto",
        });
      }
    },
    {
      scope: gridRef,
      dependencies: [
        isAnyDragging,
        hoverTarget,
        cols,
        activeSpan.col,
        activeSpan.row,
      ],
    },
  );

  const snapKey = hoverTarget ? `${hoverTarget.x},${hoverTarget.y}` : null;

  return (
    <section
      aria-labelledby="mini-playground-heading"
      className="rounded-3xl border border-black/5 bg-[#EFF6FF] p-5 text-[#171717] sm:p-8"
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2
          id="mini-playground-heading"
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
        >
          Coba seret langsung
        </h2>
        <p className="max-w-prose text-sm leading-relaxed text-[#171717]/70">
          Tarik dan pindahkan kartu ke kotak mana saja, kartu lain otomatis menyesuaikan.
        </p>
      </div>

      <DndContext
        id="landing-playground-dnd"
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragMove={handleDragMove}
        onDragCancel={handleDragCancel}
        onDragEnd={handleDragEnd}
      >
        <div
          ref={gridRef}
          aria-label="Contoh grid bento interaktif"
          className="relative grid grid-cols-2 grid-rows-[repeat(3,7.5rem)] gap-3 overflow-hidden lg:grid-cols-4"
        >
          {isAnyDragging
            ? Array.from({ length: MAX_ROWS * cols }).map((_, idx) => {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                return (
                  <div
                    key={`bg-cell-${row}-${col}`}
                    aria-hidden="true"
                    style={{ gridColumn: col + 1, gridRow: row + 1 }}
                    className="pointer-events-none z-0 rounded-2xl border border-dashed border-[#171717]/15 bg-white/40"
                  />
                );
              })
            : null}

          {renderedItems.map((item) => (
            <DraggableDemoCard key={item.id} item={item} />
          ))}

          {isAnyDragging && hoverTarget ? (
            <div
              ref={markRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-[#8A2BE2] bg-[#8A2BE2]/10 text-xs font-medium text-[#8A2BE2]"
            >
              Taruh di sini
            </div>
          ) : null}
        </div>

        <DragOverlay
          adjustScale={false}
          dropAnimation={null}
          modifiers={dragModifiers}
          style={
            activeCardRect
              ? { width: activeCardRect.width, height: activeCardRect.height }
              : undefined
          }
        >
          {activeItem ? (
            <PinchedDragCard
              key={activeItem.id}
              width={activeCardRect?.width}
              height={activeCardRect?.height}
              snapKey={snapKey}
            >
              <DemoCardSurface item={activeItem} />
            </PinchedDragCard>
          ) : null}
        </DragOverlay>
      </DndContext>
    </section>
  );
}
