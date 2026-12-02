import { arrayMove } from "@dnd-kit/sortable";
import { create } from "zustand";
import { BentoItem, BentoItemType } from "@/types/bento";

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
        content: { platform: "github", url: "", username: "" },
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

function normalizeOrder(items: BentoItem[]): BentoItem[] {
  return items.map((item, idx) => ({ ...item, position_order: idx }));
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
  markSaved: () => void;
  addItem: (type: BentoItemType, userId: string, insertIndex?: number) => void;
  reorderItems: (activeId: string, overId: string) => void;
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
    set({ items, deletedIds: [], syncedProfileId: profileId, isDirty: false }),
  markSaved: () => set({ isDirty: false, deletedIds: [] }),
  addItem: (type, userId, insertIndex) =>
    set((state) => {
      const next = [...state.items];
      const targetIndex =
        insertIndex !== undefined &&
        insertIndex >= 0 &&
        insertIndex <= next.length
          ? insertIndex
          : next.length;
      const newItem = createDefaultItem(type, userId, targetIndex);
      next.splice(targetIndex, 0, newItem);
      return {
        items: normalizeOrder(next),
        isDirty: true,
      };
    }),
  reorderItems: (activeId, overId) =>
    set((state) => {
      const oldIndex = state.items.findIndex((i) => i.id === activeId);
      const newIndex = state.items.findIndex((i) => i.id === overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
        return state;
      }
      return {
        items: normalizeOrder(arrayMove(state.items, oldIndex, newIndex)),
        isDirty: true,
      };
    }),
  resizeItem: (id, col_span, row_span) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, col_span, row_span } : item,
      ),
      isDirty: true,
    })),
  updateItemContent: (id, content) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? ({ ...item, content } as BentoItem) : item,
      ),
      isDirty: true,
    })),
  removeItem: (id) =>
    set((state) => ({
      items: normalizeOrder(state.items.filter((item) => item.id !== id)),
      deletedIds: state.deletedIds.includes(id)
        ? state.deletedIds
        : [...state.deletedIds, id],
      isDirty: true,
    })),
}));
