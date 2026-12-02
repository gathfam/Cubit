# Card Delete Bubble-Pop & Dock Drag Polish Implementation Plan

> **For agentic workers:** Execute task-by-task and keep file/symbol documentation up to date after completion.

**Goal:** Menambahkan animasi gelembung pecah (*bubble-pop burst*) saat kartu Bento dihapus, serta menghilangkan overlay & *dropzone* pembatalan pada `BottomDock` ketika kartu *existing* sedang di-drag (hanya aktif saat menarik elemen baru dari palet dock).

**Architecture:** Menggunakan GSAP timeline melalui `useGSAP` pada `BentoCardWrapper` yang menggelembungkan lalu memudarkan bodi kartu bersamaan dengan *shockwave ring* dan 10 partikel tetesan radial (`POP_PARTICLES`) sebelum memanggil `removeItem` pada `onComplete`. Di sisi drag-and-drop, `BottomDock` menerima prop `isPaletteDragging` untuk menonaktifkan `useDroppable` dan menyembunyikan UI pembatalan saat drag berasal dari kartu *existing*, sementara `BentoGrid` hanya mengevaluasi `DOCK_CANCEL_DROPZONE_ID` ketika drag berasal dari palet.

**Tech Stack:** GSAP (`@gsap/react`), `@dnd-kit/core`, React 19, Tailwind CSS v4, TypeScript.

---

### Task 1: Animasi *Bubble-Pop* Saat Menghapus Kartu

**Files & Symbols:**
- Modify: `src/components/bento/bento-card-wrapper.tsx` (`POP_PARTICLES`, `BentoCardWrapper`, `handleDelete`)

- [x] **Step 1: Definisikan partikel radial deterministik (`POP_PARTICLES`) dan state `isDeleting` + `cardBodyRef` di `BentoCardWrapper`.**
- [x] **Step 2: Tambahkan handler `handleDelete` yang langsung menghapus kartu jika `prefers-reduced-motion: reduce`, atau memicu state `isDeleting`.**
- [x] **Step 3: Tambahkan timeline GSAP pada `useGSAP` untuk efek mengembang, memudar, gelombang cincin gelembung (`[data-pop-ring]`), dan 10 droplet radial (`[data-pop-particle]`), lalu panggil `removeItem(item.id)` pada `onComplete`.**
- [x] **Step 4: Render elemen overlay gelembung saat `isDeleting`, nonaktifkan `useDraggable` dan sembunyikan toolbar saat menghapus.**

---

### Task 2: Hilangkan Aksi *Cancel* di `BottomDock` Saat Drag Kartu *Existing*

**Files & Symbols:**
- Modify: `src/components/bento/bottom-dock.tsx` (`BottomDock`, `isPaletteDragging`, `useDroppable`)
- Modify: `src/components/bento/bento-grid.tsx` (`BentoGrid`, `handleDragMove`, `handleDragEnd`)

- [x] **Step 1: Ubah prop `isDragging` menjadi `isPaletteDragging` pada `BottomDock` dan set `disabled: !isPaletteDragging` pada `useDroppable`.**
- [x] **Step 2: Pastikan di `BentoGrid` bahwa `<BottomDock isPaletteDragging={Boolean(activePaletteType)} />`, serta `handleDragMove` dan `handleDragEnd` hanya memproses `DOCK_CANCEL_DROPZONE_ID` jika drag berasal dari palet.**

---

### Task 3: Verifikasi Tipe & Lint

- [ ] **Step 1: Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint`, pastikan exit code `0` tanpa error/warning.**
