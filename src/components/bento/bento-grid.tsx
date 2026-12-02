"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import {
  DndContext,
  DragEndEvent,
  DragMoveEvent,
  DragOverlay,
  DragStartEvent,
  Modifier,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { getEventCoordinates } from "@dnd-kit/utilities";
import { useBentoStore } from "@/stores/bento-stores";
import { useIsOwner } from "@/hooks/use-is-owner";
import { useBentoAutosave } from "@/hooks/use-bento-autosave";
import {
  ensureGridPositions,
  findBestPhysicalPlacement,
  findFirstFreeCell,
  getGridRowCount,
  mobileViewOf,
  resolveGridPlacement,
} from "@/lib/bento/grid-engine";
import { BentoItem, BentoItemType } from "@/types/bento";
import { LAYOUT_COLS, MOBILE_COLS } from "@/lib/bento/constants";
import { cn } from "@/lib/utils";
import BentoCardWrapper from "./bento-card-wrapper";
import { BottomDock, DOCK_CANCEL_DROPZONE_ID } from "./bottom-dock";
import { SocialCard } from "./cards/social-card";
import { TextCard } from "./cards/text-card";
import { ImageCard } from "./cards/image-card";

gsap.registerPlugin(useGSAP, Flip);

interface BentoGridProps {
  initialItems: BentoItem[];
  profileId: string;
  initialIsOwner?: boolean;
}

const PALETTE_GHOST_ID = "__palette-ghost__";
const DEFAULT_ROW_HEIGHT_PX = 120;

interface GridMetrics {
  padLeft: number;
  padTop: number;
  borderLeft: number;
  borderTop: number;
  colGap: number;
  rowGap: number;
  cellWidth: number;
  rowHeight: number;
  getCellX: (colIndex: number) => number;
  getCellY: (rowIndex: number) => number;
  getSpanWidth: (colIndex: number, spanCol: number) => number;
  getSpanHeight: (rowIndex: number, spanRow: number) => number;
}

/** Reads resolved CSS Grid pixel dimensions so drag overlays and drop marks match any browser font/zoom scale. */
function readGridMetrics(gridEl: HTMLElement, cols: number): GridMetrics {
  const cs = getComputedStyle(gridEl);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
  const borderTop = parseFloat(cs.borderTopWidth) || 0;

  const colGap = parseFloat(cs.columnGap);
  const resolvedColGap = Number.isFinite(colGap) ? colGap : 0;
  const rowGap = parseFloat(cs.rowGap);
  const resolvedRowGap = Number.isFinite(rowGap) ? rowGap : 0;

  const parsedColTracks = cs.gridTemplateColumns
    .trim()
    .split(/\s+/)
    .map((v) => parseFloat(v))
    .filter((n) => Number.isFinite(n) && n > 0);

  const innerWidth = Math.max(0, gridEl.clientWidth - padLeft - padRight);
  const fallbackCellWidth =
    cols > 0
      ? Math.max(1, (innerWidth - resolvedColGap * Math.max(0, cols - 1)) / cols)
      : 160;
  const colTracks =
    parsedColTracks.length === cols ? parsedColTracks : [];
  const cellWidth =
    colTracks.length > 0
      ? colTracks.reduce((sum, w) => sum + w, 0) / colTracks.length
      : fallbackCellWidth;

  const autoRow = parseFloat(cs.gridAutoRows);
  const fallbackRowHeight =
    Number.isFinite(autoRow) && autoRow > 0 ? autoRow : DEFAULT_ROW_HEIGHT_PX;

  const rowTracks = cs.gridTemplateRows
    .trim()
    .split(/\s+/)
    .map((v) => parseFloat(v))
    .filter((n) => Number.isFinite(n) && n > 0);
  const rowHeight = rowTracks.length > 0 ? rowTracks[0] : fallbackRowHeight;

  const colWidthAt = (idx: number) =>
    idx >= 0 && idx < colTracks.length ? colTracks[idx] : cellWidth;
  const rowHeightAt = (idx: number) =>
    idx >= 0 && idx < rowTracks.length ? rowTracks[idx] : rowHeight;

  const getCellX = (colIndex: number) => {
    let x = padLeft;
    for (let i = 0; i < colIndex; i++) {
      x += colWidthAt(i) + resolvedColGap;
    }
    return x;
  };

  const getCellY = (rowIndex: number) => {
    let y = padTop;
    for (let i = 0; i < rowIndex; i++) {
      y += rowHeightAt(i) + resolvedRowGap;
    }
    return y;
  };

  const getSpanWidth = (colIndex: number, spanCol: number) => {
    let width = Math.max(0, spanCol - 1) * resolvedColGap;
    for (let i = 0; i < spanCol; i++) {
      width += colWidthAt(colIndex + i);
    }
    return width;
  };

  const getSpanHeight = (rowIndex: number, spanRow: number) => {
    let height = Math.max(0, spanRow - 1) * resolvedRowGap;
    for (let i = 0; i < spanRow; i++) {
      height += rowHeightAt(rowIndex + i);
    }
    return height;
  };

  return {
    padLeft,
    padTop,
    borderLeft,
    borderTop,
    colGap: resolvedColGap,
    rowGap: resolvedRowGap,
    cellWidth,
    rowHeight,
    getCellX,
    getCellY,
    getSpanWidth,
    getSpanHeight,
  };
}

function createPalettePreviewItem(
  type: BentoItemType,
  profileId: string,
): BentoItem {
  const base = {
    id: PALETTE_GHOST_ID,
    user_id: profileId,
    position_order: 0,
    col_span: 1 as const,
    row_span: 1 as const,
  };

  switch (type) {
    case "social":
      return {
        ...base,
        type: "social",
        content: {
          platform: "custom",
          url: "",
          username: "",
          custom_title: "Link",
        },
      };
    case "text":
      return {
        ...base,
        type: "text",
        content: { title: "Catatan baru", body: "", bg_color: "#FFFFFF" },
      };
    case "image":
      return {
        ...base,
        type: "image",
        content: { image_url: "", caption: "" },
      };
  }
}

function PinchedDragCard({
  width,
  height,
  snapKey,
  children,
}: {
  width?: number;
  height?: number;
  snapKey?: string | null;
  children: React.ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prevSnapKeyRef = useRef(snapKey);

  useGSAP(
    () => {
      if (!cardRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        cardRef.current,
        { scaleX: 0.86, scaleY: 0.9, rotate: -4 },
        {
          scaleX: 1.02,
          scaleY: 1.02,
          rotate: 2,
          duration: 0.65,
          ease: "elastic.out(1.2, 0.38)",
          overwrite: "auto",
        },
      );
    },
    { scope: cardRef },
  );

  useGSAP(
    () => {
      if (!cardRef.current || prevSnapKeyRef.current === snapKey) return;
      prevSnapKeyRef.current = snapKey;
      if (!snapKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        cardRef.current,
        { scale: 0.95 },
        {
          scale: 1.02,
          duration: 0.38,
          ease: "elastic.out(1, 0.45)",
          overwrite: "auto",
        },
      );
    },
    { scope: cardRef, dependencies: [snapKey] },
  );

  return (
    <div
      ref={cardRef}
      style={width && height ? { width, height } : undefined}
      className="pointer-events-none h-full w-full overflow-hidden rounded-2xl border bg-card opacity-95 shadow-2xl ring-2 ring-primary/50"
    >
      {children}
    </div>
  );
}

export default function BentoGrid({
  initialItems,
  profileId,
  initialIsOwner = false,
}: BentoGridProps) {
  const items = useBentoStore((state) => state.items);
  const setItems = useBentoStore((state) => state.setItems);
  const setLayoutItems = useBentoStore((state) => state.setLayoutItems);
  const setMobileLayout = useBentoStore((state) => state.setMobileLayout);
  const addItem = useBentoStore((state) => state.addItem);
  const syncedProfileId = useBentoStore((state) => state.syncedProfileId);
  const previewMode = useBentoStore((state) => state.previewMode);
  const isVisitorPreview = useBentoStore((state) => state.isVisitorPreview);

  const isOwner = useIsOwner(profileId, initialIsOwner);
  const saveStatus = useBentoAutosave(isOwner);
  const canEdit = isOwner && !isVisitorPreview;

  const [isDesktop, setIsDesktop] = useState(true);
  const [activePaletteType, setActivePaletteType] =
    useState<BentoItemType | null>(null);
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

  const gridRef = useRef<HTMLElement>(null);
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
    setItems(initialItems, profileId);
  }, [initialItems, profileId, setItems]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const displayItems = syncedProfileId === profileId ? items : initialItems;
  const isMobilePreview = isOwner && previewMode === "mobile";
  const isMobileView = isMobilePreview || !isDesktop;
  const cols = isMobileView ? MOBILE_COLS : LAYOUT_COLS;

  // View 2 kolom memakai proyeksi layout mobile (`mobile_grid_*`), jadi semua
  // koordinat di baseItems/renderedItems berada di ruang kolom view yang aktif.
  const baseItems = useMemo(
    () =>
      isMobileView
        ? mobileViewOf(displayItems)
        : ensureGridPositions(displayItems, LAYOUT_COLS),
    [displayItems, isMobileView],
  );

  const renderedItems = useMemo(() => {
    if (activeCardId && hoverTarget && dragSnapshot) {
      const dragged = dragSnapshot.find((i) => i.id === activeCardId);
      if (dragged) {
        return resolveGridPlacement(
          dragSnapshot,
          dragged,
          hoverTarget.x,
          hoverTarget.y,
          cols,
        );
      }
    }

    if (activePaletteType && hoverTarget && dragSnapshot) {
      const virtualGhost: BentoItem = {
        id: PALETTE_GHOST_ID,
        user_id: profileId,
        type: activePaletteType,
        position_order: 0,
        col_span: 1,
        row_span: 1,
        content: { title: "", body: "" },
      } as BentoItem;
      return resolveGridPlacement(
        dragSnapshot,
        virtualGhost,
        hoverTarget.x,
        hoverTarget.y,
        cols,
      );
    }

    return baseItems;
  }, [
    activeCardId,
    activePaletteType,
    baseItems,
    cols,
    dragSnapshot,
    hoverTarget,
    profileId,
  ]);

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

  const dragModifiers = useMemo<Modifier[]>(() => {
    const snapModifier: Modifier = ({
      activatorEvent,
      active,
      draggingNodeRect,
      transform,
    }) => {
      if (
        !active?.data?.current?.fromPalette ||
        !draggingNodeRect ||
        !activatorEvent
      ) {
        return transform;
      }
      const coords = getEventCoordinates(activatorEvent);
      if (!coords) return transform;
      const offsetX = coords.x - draggingNodeRect.left;
      const offsetY = coords.y - draggingNodeRect.top;
      const targetWidth = activeCardRect?.width ?? draggingNodeRect.width;
      const targetHeight = activeCardRect?.height ?? draggingNodeRect.height;
      return {
        ...transform,
        x: transform.x + offsetX - targetWidth / 2,
        y: transform.y + offsetY - targetHeight / 2,
      };
    };
    return [snapModifier];
  }, [activeCardRect]);

  function computeCellFromPointer(
    pointerX: number,
    pointerY: number,
    spanCol: number,
    spanRow: number,
    isFromPalette: boolean,
    excludeId: string | null,
  ): { x: number; y: number } | null {
    const gridEl = gridRef.current;
    if (!gridEl) return null;

    const rect = gridEl.getBoundingClientRect();
    const metrics = readGridMetrics(gridEl, cols);
    const stepX = metrics.cellWidth + metrics.colGap;
    const stepY = metrics.rowHeight + metrics.rowGap;
    const originX = rect.left + metrics.borderLeft + metrics.padLeft;
    const originY = rect.top + metrics.borderTop + metrics.padTop;

    const cursorCol = Math.floor((pointerX - originX) / stepX);
    const cursorRow = Math.floor((pointerY - originY) / stepY);

    const idealX = isFromPalette
      ? (pointerX - originX) / stepX - 0.5
      : (pointerX - grabOffsetRef.current.x - originX) / stepX;
    const idealY = isFromPalette
      ? (pointerY - originY) / stepY - 0.5
      : (pointerY - grabOffsetRef.current.y - originY) / stepY;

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
      x: best.x,
      y: Math.min(Math.max(8, 12 - spanRow), best.y),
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
    const data = event.active.data.current;
    const coords = getEventCoordinates(event.activatorEvent);
    activatorCoordsRef.current = coords;
    setDragSnapshot(baseItems);
    lastCellKeyRef.current = null;

    if (data?.fromPalette) {
      const type = data.type as BentoItemType;
      const placedRects = baseItems.map((i) => ({
        x: i.content.grid_x ?? 0,
        y: i.content.grid_y ?? 0,
        w: i.col_span,
        h: i.row_span,
      }));
      const firstFree = findFirstFreeCell(placedRects, 1, 1, cols);
      const metrics = gridRef.current
        ? readGridMetrics(gridRef.current, cols)
        : null;
      const cellWidth = metrics ? metrics.getSpanWidth(firstFree.x, 1) : 160;
      const cellHeight = metrics
        ? metrics.getSpanHeight(firstFree.y, 1)
        : DEFAULT_ROW_HEIGHT_PX;
      grabOffsetRef.current = { x: 0, y: 0 };
      setActivePaletteType(type);
      setActiveCardId(null);
      setActiveCardRect({ width: cellWidth, height: cellHeight });
      setHoverTarget(firstFree);
      lastCellKeyRef.current = `${firstFree.x},${firstFree.y}`;
      return;
    }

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
    setActivePaletteType(null);
    const initialCell = {
      x: card?.content.grid_x ?? 0,
      y: card?.content.grid_y ?? 0,
    };
    setHoverTarget(initialCell);
    lastCellKeyRef.current = `${initialCell.x},${initialCell.y}`;
  }

  function handleDragMove(event: DragMoveEvent) {
    if (!activatorCoordsRef.current) return;

    const data = event.active.data.current;
    const isFromPalette = Boolean(data?.fromPalette);

    if (isFromPalette && event.over?.id === DOCK_CANCEL_DROPZONE_ID) {
      if (lastCellKeyRef.current !== "cancel") {
        captureFlipSnapshot();
        lastCellKeyRef.current = "cancel";
        setHoverTarget(null);
      }
      return;
    }

    const pointerX = activatorCoordsRef.current.x + event.delta.x;
    const pointerY = activatorCoordsRef.current.y + event.delta.y;

    const draggedCard = !isFromPalette
      ? dragSnapshot?.find((i) => i.id === String(event.active.id))
      : null;

    const spanCol = draggedCard ? draggedCard.col_span : 1;
    const spanRow = draggedCard ? draggedCard.row_span : 1;

    const cell = computeCellFromPointer(
      pointerX,
      pointerY,
      spanCol,
      spanRow,
      isFromPalette,
      draggedCard ? draggedCard.id : null,
    );
    if (!cell) return;

    const key = `${cell.x},${cell.y}`;
    if (lastCellKeyRef.current !== key) {
      captureFlipSnapshot();
      lastCellKeyRef.current = key;
      setHoverTarget(cell);
    }
  }

  function clearDragState() {
    setActivePaletteType(null);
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

  function handleDragEnd(event: DragEndEvent) {
    const target = hoverTarget;
    const paletteType = activePaletteType;
    const cardId = activeCardId;
    const snapshot = dragSnapshot;

    clearDragState();

    if ((paletteType && event.over?.id === DOCK_CANCEL_DROPZONE_ID) || !target)
      return;

    if (paletteType) {
      addItem(
        paletteType,
        profileId,
        target,
        isMobileView ? "mobile" : "desktop",
      );
      return;
    }

    if (cardId && snapshot) {
      const dragged = snapshot.find((i) => i.id === cardId);
      if (dragged) {
        const resolved = resolveGridPlacement(
          snapshot,
          dragged,
          target.x,
          target.y,
          cols,
        );
        // Drop di view mobile hanya mengubah layout mobile, dan sebaliknya.
        if (isMobileView) setMobileLayout(resolved);
        else setLayoutItems(resolved);
        dropSeqRef.current += 1;
        setLastDropped({ id: cardId, seq: dropSeqRef.current });
      }
    }
  }

  const activeItem = activeCardId
    ? (dragSnapshot ?? baseItems).find((i) => i.id === activeCardId) ?? null
    : null;

  const isAnyDragging = Boolean(activePaletteType || activeCardId);
  const totalRows = isAnyDragging
    ? Math.max(4, getGridRowCount(renderedItems, 4))
    : getGridRowCount(renderedItems, 1);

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

  const gridElement = (
    <section
      ref={gridRef}
      aria-label="Grid bento"
      className={cn(
        "relative grid auto-rows-30 gap-3 transition-all",
        isMobilePreview
          ? "mx-auto w-full max-w-[390px] grid-cols-2 rounded-3xl border bg-background p-4 shadow-sm"
          : "grid-cols-2 lg:grid-cols-4",
        canEdit && "min-h-64 pb-24",
      )}
    >
      {isAnyDragging
        ? Array.from({ length: totalRows * cols }).map((_, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            return (
              <div
                key={`bg-cell-${row}-${col}`}
                aria-hidden="true"
                style={{ gridColumn: col + 1, gridRow: row + 1 }}
                className="pointer-events-none z-0 rounded-2xl border border-dashed border-muted-foreground/20 bg-muted/20"
              />
            );
          })
        : null}

      {renderedItems.length === 0 && !isAnyDragging ? (
        <div className="col-span-full flex min-h-48 items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center text-sm text-muted-foreground">
          {canEdit
            ? "Belum ada kartu. Klik atau seret elemen dari dock di bawah!"
            : "Belum ada kartu"}
        </div>
      ) : (
        renderedItems
          .filter((item) => item.id !== PALETTE_GHOST_ID)
          .map((item) => (
            <BentoCardWrapper
              key={item.id}
              item={item}
              isOwner={canEdit}
              useExplicitGrid={true}
            >
              {renderCardContent(item, canEdit)}
            </BentoCardWrapper>
          ))
      )}

      {isAnyDragging && hoverTarget ? (
        <div
          ref={markRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/10 text-xs font-medium text-primary"
        >
          Taruh di sini
        </div>
      ) : null}
    </section>
  );

  if (!isOwner) {
    return gridElement;
  }

  return (
    <DndContext
      id="bento-dnd"
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      {gridElement}
      <BottomDock
        profileId={profileId}
        isPaletteDragging={Boolean(activePaletteType)}
        saveStatus={saveStatus}
      />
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
        {activePaletteType ? (
          <PinchedDragCard
            key={activePaletteType}
            width={activeCardRect?.width}
            height={activeCardRect?.height}
            snapKey={snapKey}
          >
            {renderCardContent(
              createPalettePreviewItem(activePaletteType, profileId),
              false,
            )}
          </PinchedDragCard>
        ) : activeItem ? (
          <PinchedDragCard
            key={activeItem.id}
            width={activeCardRect?.width}
            height={activeCardRect?.height}
            snapKey={snapKey}
          >
            {renderCardContent(activeItem, false)}
          </PinchedDragCard>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function renderCardContent(item: BentoItem, isOwner: boolean) {
  switch (item.type) {
    case "text":
      return (
        <TextCard
          itemId={item.id}
          content={item.content}
          col_span={item.col_span}
          row_span={item.row_span}
          isOwner={isOwner}
        />
      );
    case "social":
      return (
        <SocialCard
          itemId={item.id}
          content={item.content}
          col_span={item.col_span}
          row_span={item.row_span}
          isOwner={isOwner}
        />
      );
    case "image":
      return (
        <ImageCard
          itemId={item.id}
          userId={item.user_id}
          content={item.content}
          col_span={item.col_span}
          row_span={item.row_span}
          isOwner={isOwner}
        />
      );
  }
}
