import { create } from "zustand";
import { BentoItem, BentoItemType } from "@/types/bento";
import {
  applyMobileLayout,
  ensureGridPositions,
  hasMobileLayout,
  mobileViewOf,
  projectMobileLayout,
  resolveGridPlacement,
} from "@/lib/bento/grid-engine";
import { LAYOUT_COLS, MOBILE_COLS } from "@/lib/bento/constants";

export type PreviewMode = "desktop" | "mobile";

/** Layout mana yang sedang diedit: desktop (4 kolom) atau mobile (2 kolom). */
export type LayoutView = "desktop" | "mobile";

/** Patch parsial untuk `content`; di-merge ke konten TERBARU di store. */
export type BentoContentPatch = Partial<BentoItem["content"]>;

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
  /**
   * Naik di setiap mutasi. Autosave memotret nilai ini saat mulai menyimpan;
   * `markSaved` hanya membersihkan `isDirty` kalau tidak ada mutasi sejak itu.
   */
  revision: number;
  syncedProfileId: string | null;
  previewMode: PreviewMode;
  isVisitorPreview: boolean;
  setPreviewMode: (mode: PreviewMode) => void;
  toggleVisitorPreview: () => void;
  setItems: (items: BentoItem[], profileId: string) => void;
  /** Hasil drag di view desktop: `grid_x/grid_y` baru untuk semua kartu. */
  setLayoutItems: (items: BentoItem[]) => void;
  /** Hasil drag di view mobile (proyeksi): hanya `mobile_grid_*` yang ditulis. */
  setMobileLayout: (mobileView: BentoItem[]) => void;
  markSaved: (savedRevision: number, sentDeletedIds: string[]) => void;
  addItem: (
    type: BentoItemType,
    userId: string,
    target?: { x: number; y: number },
    view?: LayoutView,
  ) => void;
  resizeItem: (id: string, col_span: 1 | 2, row_span: 1 | 2) => void;
  updateItemContent: (id: string, patch: BentoContentPatch) => void;
  removeItem: (id: string) => void;
}

export const useBentoStore = create<BentoState>()((set) => ({
  items: [],
  deletedIds: [],
  isDirty: false,
  revision: 0,
  syncedProfileId: null,
  previewMode: "desktop",
  isVisitorPreview: false,
  setPreviewMode: (previewMode) => set({ previewMode }),
  toggleVisitorPreview: () =>
    set((state) => ({ isVisitorPreview: !state.isVisitorPreview })),
  setItems: (items, profileId) =>
    set((state) => {
      // router.refresh() (mis. setelah edit bio) mengirim ulang initialItems.
      // Jangan timpa perubahan kartu yang belum tersimpan untuk profil yang sama.
      if (state.syncedProfileId === profileId && state.isDirty) return state;
      return {
        items: ensureGridPositions(items, LAYOUT_COLS),
        deletedIds: [],
        syncedProfileId: profileId,
        isDirty: false,
        revision: state.revision + 1,
      };
    }),
  setLayoutItems: (items) =>
    set((state) => ({
      items,
      isDirty: true,
      revision: state.revision + 1,
    })),
  setMobileLayout: (mobileView) =>
    set((state) => ({
      items: applyMobileLayout(state.items, mobileView),
      isDirty: true,
      revision: state.revision + 1,
    })),
  markSaved: (savedRevision, sentDeletedIds) =>
    set((state) => {
      const sent = new Set(sentDeletedIds);
      return {
        deletedIds: state.deletedIds.filter((id) => !sent.has(id)),
        isDirty: state.isDirty && state.revision !== savedRevision,
      };
    }),
  addItem: (type, userId, target, view = "desktop") =>
    set((state) => {
      const newItem = createDefaultItem(type, userId, state.items.length);
      let nextItems: BentoItem[];
      if (target && view === "mobile") {
        // Desktop: sel kosong pertama. Mobile: tepat di target drop.
        const withDesktop = ensureGridPositions(
          [...state.items, newItem],
          LAYOUT_COLS,
        );
        const placed = withDesktop.find((i) => i.id === newItem.id) ?? newItem;
        const mobileResolved = resolveGridPlacement(
          mobileViewOf(state.items),
          projectMobileLayout([placed])[0],
          target.x,
          target.y,
          MOBILE_COLS,
        );
        nextItems = applyMobileLayout(withDesktop, mobileResolved);
      } else if (target) {
        nextItems = resolveGridPlacement(
          state.items,
          newItem,
          target.x,
          target.y,
          LAYOUT_COLS,
        );
      } else {
        nextItems = ensureGridPositions([...state.items, newItem], LAYOUT_COLS);
      }
      return {
        items: nextItems,
        isDirty: true,
        revision: state.revision + 1,
      };
    }),
  resizeItem: (id, col_span, row_span) =>
    set((state) => {
      const targetItem = state.items.find((i) => i.id === id);
      if (!targetItem) return state;
      const resized = { ...targetItem, col_span, row_span } as BentoItem;
      let nextItems = resolveGridPlacement(
        state.items,
        resized,
        targetItem.content.grid_x ?? 0,
        targetItem.content.grid_y ?? 0,
        LAYOUT_COLS,
      );

      // Layout mobile yang sudah dikustomisasi ikut di-resolve di sekitar
      // kartu yang berubah ukuran, supaya tidak ada tumpang tindih.
      if (hasMobileLayout(state.items)) {
        const view = mobileViewOf(state.items);
        const current = view.find((i) => i.id === id);
        if (current) {
          const mobileResolved = resolveGridPlacement(
            view,
            { ...current, col_span, row_span } as BentoItem,
            current.content.grid_x ?? 0,
            current.content.grid_y ?? 0,
            MOBILE_COLS,
          );
          nextItems = applyMobileLayout(nextItems, mobileResolved);
        }
      }
      return {
        items: nextItems,
        isDirty: true,
        revision: state.revision + 1,
      };
    }),
  updateItemContent: (id, patch) =>
    set((state) => {
      if (!state.items.some((item) => item.id === id)) return state;
      return {
        items: state.items.map((item) =>
          item.id === id
            ? ({ ...item, content: { ...item.content, ...patch } } as BentoItem)
            : item,
        ),
        isDirty: true,
        revision: state.revision + 1,
      };
    }),
  removeItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
      deletedIds: state.deletedIds.includes(id)
        ? state.deletedIds
        : [...state.deletedIds, id],
      isDirty: true,
      revision: state.revision + 1,
    })),
}));
