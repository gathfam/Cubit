# Playground Drag-and-Drop & Figma-Style Dock Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menghadirkan pengalaman *playground* penuh: *drag-and-drop* pengurutan kartu di grid (`@dnd-kit`), **Figma-style Bottom Floating Dock** berisi elemen yang bisa diklik atau di-*drag* ke grid, serta toggle **Desktop / Mobile Preview**.

**Architecture:** Menambahkan `addItem`, `reorderItems`, dan `previewMode` (`'desktop' | 'mobile'`) ke `useBentoStore`. Membungkus area playground dengan `DndContext` (`@dnd-kit/core`) yang menangani dua jenis drag: (1) mengurutkan kartu yang sudah ada (`SortableContext`), dan (2) menjatuhkan template elemen baru dari `BottomDock` ke dalam grid.

**Tech Stack:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, Zustand, Tailwind CSS v4, Hugeicons.

**Spec:** [`docs/PRD.md`](../PRD.md) (FR-09, FR-11, FR-12) · [`docs/WIREFRAME.md`](../WIREFRAME.md) (Bagian 3.2, 3.3, 4.1)

## Global Constraints
- Hanya aktif saat `isOwner === true`; pengunjung publik tidak menerima dok atau sensor drag.
- Pointer sensor memakai `activationConstraint: { distance: 6 }` agar klik biasa (buka link / edit teks) tidak tertukar dengan drag.
- Dok melayang di bawah (`fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full backdrop-blur-md`).

## Review Focus
- Mengklik tombol resize, hapus, atau mengetik di `TextCard` tidak boleh memicu drag kartu.
- Meng-drag elemen baru dari `BottomDock` lalu membatalkannya (drop di luar grid) tidak boleh menambah kartu kosong.
- Urutan `position_order` seluruh item harus diperbarui berurutan (`0, 1, 2, ...`) setiap selesai `reorderItems` atau `addItem`.
- Mobile Preview (`max-w-[390px]`) di desktop harus memaksa grid tampil 2 kolom (`grid-cols-2`) tanpa mengubah ukuran jendela browser.

---

### Task 1: Tambah `addItem`, `reorderItems`, dan `previewMode` di `useBentoStore`

**Files:**
- Modify: `src/stores/bento-stores.ts`

**Interfaces:**
- Produces:
  - `previewMode: "desktop" | "mobile"`
  - `setPreviewMode: (mode: "desktop" | "mobile") => void`
  - `addItem: (type: BentoItemType, userId: string, insertIndex?: number) => void`
  - `reorderItems: (activeId: string, overId: string) => void`

- [ ] **Step 1: Tambahkan state dan action ke `src/stores/bento-stores.ts`**
  - `addItem` membuat item baru dengan `crypto.randomUUID()`, default `col_span: 1`, `row_span: 1`, `content` default per tipe, menyisipkan di `insertIndex` (atau di akhir), menormalkan `position_order`, dan set `isDirty: true`.
  - `reorderItems` memakai `arrayMove` dari `@dnd-kit/sortable`, memperbarui `position_order` tiap item, dan set `isDirty: true`.
- [ ] **Step 2: Verifikasi TypeScript**
  - Run: `pnpm exec tsc --noEmit`
  - Expected: 0 error.
- [ ] **Step 3: Commit**
  - Commit message: `feat: add addItem, reorderItems, and previewMode to bento store`

---

### Task 2: Jadikan `BentoCardWrapper` Sortable (`useSortable`)

**Files:**
- Modify: `src/components/bento/bento-card-wrapper.tsx`

**Interfaces:**
- Consumes: `useSortable` (`@dnd-kit/sortable`), `CSS` (`@dnd-kit/utilities`).
- Props tetap kompatibel: `{ item, isOwner, children }`.

- [ ] **Step 1: Pasang `useSortable({ id: item.id, disabled: !isOwner })` di `BentoCardWrapper`**
  - Gabungkan `setNodeRef` dengan `cardRef` GSAP agar keduanya bekerja pada `<article>` yang sama.
  - Terapkan `transform` & `transition` dari `useSortable` serta feedback visual saat `isDragging` (`opacity-60 scale-[1.02] shadow-lg`).
  - Tambahkan *drag handle* atau `listeners` + `attributes` (pastikan elemen interaktif di toolbar & input memakai `onPointerDown={(e) => e.stopPropagation()}` atau `data-no-dnd`).
- [ ] **Step 2: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 3: Commit**
  - Commit message: `feat: integrate @dnd-kit useSortable into BentoCardWrapper`

---

### Task 3: Buat `BottomDock` (Figma-Style) & Hubungkan `DndContext` di `BentoGrid`

**Files:**
- Create: `src/components/bento/bottom-dock.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

**Interfaces:**
- Produces: `BottomDock({ profileId, saveStatus })` dengan 3 item draggable/clickable (`social`, `text`, `image`), toggle Desktop/Mobile, dan slot status Auto-Save.

- [ ] **Step 1: Buat `src/components/bento/bottom-dock.tsx`**
  - Setiap tombol tipe widget dibungkus `useDraggable({ id: "palette-<type>", data: { fromPalette: true, type } })` sekaligus mendukung `onClick={() => addItem(type, profileId)}`.
  - Tambahkan toggle `Desktop / Mobile` yang memanggil `setPreviewMode`.
  - Tambahkan placeholder badge status simpan (akan disambungkan penuh di Plan 04).
- [ ] **Step 2: Hubungkan `DndContext`, `SortableContext`, dan `DragOverlay` di `BentoGrid`**
  - Jika `isOwner`, render `<DndContext>` membungkus grid dan `<BottomDock />`.
  - Di `onDragEnd`: bedakan `active.data.current?.fromPalette` (panggil `addItem`) vs reorder kartu (panggil `reorderItems`).
  - Terapkan kelas container preview mobile (`mx-auto w-full max-w-[390px] grid-cols-2 rounded-3xl border p-4`) saat `previewMode === "mobile"`.
- [ ] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 4: Commit**
  - Commit message: `feat: add Figma-style BottomDock with click/drag-to-add and mobile preview`
