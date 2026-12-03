# Landing MiniPlayground 3-Row Bounds Implementation Plan

> **For agentic workers:** Apply strict 3-row bounding to `MiniPlayground` on branch `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Membatasi area drag pada `MiniPlayground` di `/` menjadi tepat 3 baris (*row*) sehingga kartu tidak bisa ditarik keluar dari area grid maupun memicu penambahan baris ke-4.

**Architecture:** Menambahkan batas konstan `MAX_ROWS = 3`, solver penempatan berbatas `resolveBoundedGridPlacement` (menolak penempatan yang meluap ke baris ke-4 dengan mengembalikan `null`), modifier `restrictToGridBounds` untuk mengunci posisi `<DragOverlay>` di dalam batas `gridRef`, serta mengunci tinggi CSS Grid dengan `grid-rows-[repeat(3,7.5rem)]`.

**Tech Stack:** Next.js 16, React 19, TypeScript, `@dnd-kit/core`, GSAP (`Flip`), Tailwind CSS v4.

---

### Task 1: Batas 3 Baris & Containment Drag di `MiniPlayground`

**Files & Symbols:**
- Modify: `src/components/landing/mini-playground.tsx` (`MAX_ROWS`, `MOBILE_CARD_IDS`, `resolveBoundedGridPlacement`, `MiniPlayground`)

- [x] **Step 1:** Tambahkan `MAX_ROWS = 3` dan `resolveBoundedGridPlacement` yang menempatkan kartu berarea besar lebih dulu dan mengembalikan `null` jika ada kartu yang tidak muat di dalam 3 baris.
- [x] **Step 2:** Batasi daftar kartu di viewport mobile (`cols = 2`) memakai `MOBILE_CARD_IDS` (4 kartu = 5 dari 6 sel) agar tetap punya ruang geser di dalam 3 baris, dan gabungkan hasil drag kembali ke state penuh saat `handleDragEnd`.
- [x] **Step 3:** Kunci grid ke `grid-rows-[repeat(3,7.5rem)]`, render background cell `MAX_ROWS * cols`, clamp `computeCellFromPointer`, tolak `hoverTarget` saat `resolveBoundedGridPlacement` mengembalikan `null`, dan pasang modifier `restrictToGridBounds` pada `<DragOverlay>`.

---

### Task 2: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.
