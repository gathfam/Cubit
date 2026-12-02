"use client";

import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useBentoStore } from "@/stores/bento-stores";
import { useIsOwner } from "@/hooks/use-is-owner";
import { useBentoAutosave } from "@/hooks/use-bento-autosave";
import { BentoItem, BentoItemType } from "@/types/bento";
import { cn } from "@/lib/utils";
import BentoCardWrapper from "./bento-card-wrapper";
import { BottomDock, DOCK_CANCEL_DROPZONE_ID } from "./bottom-dock";
import { SocialCard } from "./cards/social-card";
import { TextCard } from "./cards/text-card";
import { ImageCard } from "./cards/image-card";

interface BentoGridProps {
  initialItems: BentoItem[];
  profileId: string;
  initialIsOwner?: boolean;
}

const GRID_DROPZONE_ID = "bento-grid-dropzone";
const PALETTE_GHOST_ID = "__palette-ghost__";

function SortableGhostCard({ type }: { type: BentoItemType }) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: PALETTE_GHOST_ID });

  const label =
    type === "social" ? "Link" : type === "text" ? "Teks" : "Gambar";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...attributes}
      {...listeners}
      className="col-span-1 row-span-1 flex h-full min-h-30 items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/10 p-3 text-center text-xs font-medium text-primary"
    >
      Taruh {label} di sini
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
  const addItem = useBentoStore((state) => state.addItem);
  const reorderItems = useBentoStore((state) => state.reorderItems);
  const syncedProfileId = useBentoStore((state) => state.syncedProfileId);
  const previewMode = useBentoStore((state) => state.previewMode);
  const isVisitorPreview = useBentoStore((state) => state.isVisitorPreview);

  const isOwner = useIsOwner(profileId, initialIsOwner);
  const saveStatus = useBentoAutosave(isOwner);
  const canEdit = isOwner && !isVisitorPreview;
  const [activePaletteType, setActivePaletteType] =
    useState<BentoItemType | null>(null);
  const [ghostIndex, setGhostIndex] = useState<number | null>(null);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const lastOverCardIdRef = useRef<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
  );

  const { setNodeRef: setDropzoneRef, isOver } = useDroppable({
    id: GRID_DROPZONE_ID,
    disabled: !canEdit,
  });

  useEffect(() => {
    setItems(initialItems, profileId);
  }, [initialItems, profileId, setItems]);

  const displayItems = syncedProfileId === profileId ? items : initialItems;

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    lastOverCardIdRef.current = null;
    if (data?.fromPalette) {
      setActivePaletteType(data.type as BentoItemType);
      setGhostIndex(displayItems.length);
      setActiveCardId(null);
      return;
    }
    setActiveCardId(String(event.active.id));
    setActivePaletteType(null);
    setGhostIndex(null);
  }

  function handleDragOver(event: DragOverEvent) {
    const data = event.active.data.current;
    const { over } = event;

    if (!data?.fromPalette) {
      if (
        over &&
        over.id !== DOCK_CANCEL_DROPZONE_ID &&
        over.id !== GRID_DROPZONE_ID
      ) {
        lastOverCardIdRef.current = String(over.id);
      }
      return;
    }

    if (over?.id === DOCK_CANCEL_DROPZONE_ID) {
      setGhostIndex(null);
      return;
    }

    if (!over) {
      setGhostIndex((prev) => (prev === null ? displayItems.length : prev));
      return;
    }

    const overId = String(over.id);
    if (overId === PALETTE_GHOST_ID) return;

    if (overId === GRID_DROPZONE_ID) {
      setGhostIndex(displayItems.length);
      return;
    }

    const idx = displayItems.findIndex((i) => i.id === overId);
    if (idx !== -1) {
      setGhostIndex(idx);
    }
  }

  function handleDragCancel() {
    setActivePaletteType(null);
    setGhostIndex(null);
    setActiveCardId(null);
    lastOverCardIdRef.current = null;
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const data = active.data.current;
    const targetGhostIndex = ghostIndex;
    const fallbackOverCardId = lastOverCardIdRef.current;

    setActivePaletteType(null);
    setGhostIndex(null);
    setActiveCardId(null);
    lastOverCardIdRef.current = null;

    if (over?.id === DOCK_CANCEL_DROPZONE_ID) return;

    if (data?.fromPalette) {
      const type = data.type as BentoItemType;
      const overId = over ? String(over.id) : "";
      if (overId === PALETTE_GHOST_ID && targetGhostIndex !== null) {
        addItem(type, profileId, targetGhostIndex);
        return;
      }
      const overIndex = overId
        ? displayItems.findIndex((i) => i.id === overId)
        : -1;
      addItem(
        type,
        profileId,
        overIndex >= 0 ? overIndex : (targetGhostIndex ?? displayItems.length),
      );
      return;
    }

    const activeId = String(active.id);
    const rawOverId = over ? String(over.id) : null;
    const targetId =
      rawOverId && rawOverId !== GRID_DROPZONE_ID
        ? rawOverId
        : (fallbackOverCardId ??
          (displayItems.length > 0
            ? displayItems[displayItems.length - 1].id
            : null));

    if (targetId && activeId !== targetId) {
      reorderItems(activeId, targetId);
    }
  }

  const activeItem = activeCardId
    ? displayItems.find((i) => i.id === activeCardId) ?? null
    : null;

  const isMobilePreview = isOwner && previewMode === "mobile";

  const showGhost = Boolean(activePaletteType && ghostIndex !== null);
  const sortableIds = showGhost
    ? [
        ...displayItems.slice(0, ghostIndex!).map((i) => i.id),
        PALETTE_GHOST_ID,
        ...displayItems.slice(ghostIndex!).map((i) => i.id),
      ]
    : displayItems.map((i) => i.id);

  const gridElement = (
    <section
      ref={setDropzoneRef}
      aria-label="Grid bento"
      className={cn(
        "grid auto-rows-30 gap-3 transition-all",
        isMobilePreview
          ? "mx-auto w-full max-w-[390px] grid-cols-2 rounded-3xl border bg-background p-4 shadow-sm"
          : "grid-cols-2 lg:grid-cols-4",
        canEdit && "min-h-64 pb-24",
        activePaletteType &&
          isOver &&
          "rounded-2xl ring-2 ring-primary/40 ring-offset-4",
      )}
    >
      {displayItems.length === 0 && !showGhost ? (
        <div
          className={cn(
            "col-span-full flex min-h-48 items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center text-sm text-muted-foreground transition-colors",
            activePaletteType &&
              "border-primary bg-primary/10 font-medium text-primary",
          )}
        >
          {canEdit
            ? activePaletteType
              ? "Lepas di sini untuk menambahkan kartu"
              : "Belum ada kartu. Klik atau seret elemen dari dock di bawah!"
            : "Belum ada kartu"}
        </div>
      ) : (
        <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
          {sortableIds.map((id) => {
            if (id === PALETTE_GHOST_ID && activePaletteType) {
              return <SortableGhostCard key={id} type={activePaletteType} />;
            }
            const item = displayItems.find((i) => i.id === id);
            if (!item) return null;
            return (
              <BentoCardWrapper key={item.id} item={item} isOwner={canEdit}>
                {renderCardContent(item, canEdit)}
              </BentoCardWrapper>
            );
          })}
        </SortableContext>
      )}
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
      onDragOver={handleDragOver}
      onDragCancel={handleDragCancel}
      onDragEnd={handleDragEnd}
    >
      {gridElement}
      <BottomDock
        profileId={profileId}
        isDragging={Boolean(activePaletteType || activeCardId)}
        saveStatus={saveStatus}
      />
      <DragOverlay>
        {activePaletteType ? (
          <div className="pointer-events-none rounded-full border bg-background/95 px-4 py-2 text-xs font-medium shadow-lg ring-2 ring-primary/30 backdrop-blur-md">
            + Tambah{" "}
            {activePaletteType === "social"
              ? "Link"
              : activePaletteType === "text"
                ? "Teks"
                : "Gambar"}
          </div>
        ) : activeItem ? (
          <div className="pointer-events-none h-30 w-40 overflow-hidden rounded-2xl border bg-card opacity-90 shadow-xl ring-2 ring-primary/30">
            {renderCardContent(activeItem, false)}
          </div>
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
