import { create } from "zustand";
import { BentoItem, BentoItemType } from "@/types/bento";
import {
  ensureGridPositions,
  resolveGridPlacement,
} from "@/lib/bento/grid-engine";

export type PreviewMode = "desktop" | "mobile";

function createDefaultItem(
  type: BentoItemType,
  userId: string,
  positionOrder: number,
): BentoItem {
  const base = {
    id: crypto.randomUUID(),
    user_id: userId,
    position_order: positionOrder,
    col_span: 1 as const,
    row_span: 1 as const,
  };

  switch (type) {
    case "social":
      return {
        ...base,
        type: "social",
        content: { platform: "custom", url: "", username: "" },
      };
    case "text":
      return {
        ...base,
        type: "text",
        content: { title: "", body: "", bg_color: "#FFFFFF" },
      };
    case "image":
      return {
        ...base,
        type: "image",
        content: { image_url: "", caption: "" },
      };
  }
}

interface BentoState {
  items: BentoItem[];
  deletedIds: string[];
  isDirty: boolean;
  syncedProfileId: string | null;
  previewMode: PreviewMode;
  isVisitorPreview: boolean;
  setPreviewMode: (mode: PreviewMode) => void;
  toggleVisitorPreview: () => void;
  setItems: (items: BentoItem[], profileId: string) => void;
  setLayoutItems: (items: BentoItem[]) => void;
  markSaved: () => void;
  addItem: (
    type: BentoItemType,
    userId: string,
    target?: { x: number; y: number },
  ) => void;
  resizeItem: (id: string, col_span: 1 | 2, row_span: 1 | 2) => void;
  updateItemContent: (id: string, content: BentoItem["content"]) => void;
  removeItem: (id: string) => void;
}

export const useBentoStore = create<BentoState>()((set) => ({
  items: [],
  deletedIds: [],
  isDirty: false,
  syncedProfileId: null,
  previewMode: "desktop",
  isVisitorPreview: false,
  setPreviewMode: (previewMode) => set({ previewMode }),
  toggleVisitorPreview: () =>
    set((state) => ({ isVisitorPreview: !state.isVisitorPreview })),
  setItems: (items, profileId) =>
    set({
      items: ensureGridPositions(items, 4),
      deletedIds: [],
      syncedProfileId: profileId,
      isDirty: false,
    }),
  setLayoutItems: (items) => set({ items, isDirty: true }),
  markSaved: () => set({ isDirty: false, deletedIds: [] }),
  addItem: (type, userId, target) =>
    set((state) => {
      const newItem = createDefaultItem(type, userId, state.items.length);
      const nextItems = target
        ? resolveGridPlacement(state.items, newItem, target.x, target.y, 4)
        : ensureGridPositions([...state.items, newItem], 4);
      return {
        items: nextItems,
        isDirty: true,
      };
    }),
  resizeItem: (id, col_span, row_span) =>
    set((state) => {
      const targetItem = state.items.find((i) => i.id === id);
      if (!targetItem) return state;
      const resized = { ...targetItem, col_span, row_span } as BentoItem;
      const nextItems = resolveGridPlacement(
        state.items,
        resized,
        targetItem.content.grid_x ?? 0,
        targetItem.content.grid_y ?? 0,
        4,
      );
      return {
        items: nextItems,
        isDirty: true,
      };
    }),
  updateItemContent: (id, content) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? ({ ...item, content } as BentoItem) : item,
      ),
      isDirty: true,
    })),
  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
      deletedIds: state.deletedIds.includes(id)
        ? state.deletedIds
        : [...state.deletedIds, id],
      isDirty: true,
    })),
}));
