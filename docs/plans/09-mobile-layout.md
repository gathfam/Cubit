# Layout Mobile Terpisah (Reposisi di View 2 Kolom) Implementation Plan

**Goal:** Mengembalikan kemampuan memindahkan kartu di HP / preview mobile tanpa merusak layout desktop (temuan H2 di plan 08 sempat dimatikan sementara).

**Architecture:** Setiap kartu menyimpan dua set koordinat di `content` (JSONB, tanpa migrasi):
- `grid_x/grid_y` → layout desktop 4 kolom (`LAYOUT_COLS`).
- `mobile_grid_x/mobile_grid_y` → layout mobile 2 kolom (`MOBILE_COLS`), **opsional**.

View 2 kolom memakai *proyeksi*: `mobileViewOf(items)` menyalin koordinat mobile ke `grid_x/grid_y` di salinan item, lalu menjalankan grid engine yang sama. Hasil drop ditulis balik hanya ke `mobile_grid_*` (`applyMobileLayout`). Selama belum pernah ada drag di mobile, koordinat mobile kosong dan layout mobile mengikuti urutan baca desktop (auto-flow).

## Aturan
- Drag di view 4 kolom → hanya `grid_x/grid_y`. Drag di view 2 kolom → hanya `mobile_grid_*` (seluruh kartu dibekukan sekali, supaya auto-flow tidak menggeser kartu lain).
- Tambah kartu lewat drag palette di view 2 kolom → posisi desktop = sel kosong pertama, posisi mobile = target drop.
- Resize: layout desktop di-resolve seperti biasa; kalau layout mobile sudah dikustomisasi, layout mobile juga di-resolve di sekitar kartu yang di-resize.
- Pengunjung di HP melihat layout mobile milik owner.

## Tasks
- [x] Tipe `GridPosition.mobile_grid_x/mobile_grid_y`; `MOBILE_COLS` di constants
- [x] `grid-engine.ts`: `projectMobileLayout`, `mobileViewOf`, `applyMobileLayout`, `hasMobileLayout`
- [x] Store: `setMobileLayout`, `addItem(..., view)`, `resizeItem` menjaga layout mobile
- [x] `bento-grid.tsx`: proyeksi di view 2 kolom, drag aktif lagi, drop menulis ke layout yang sesuai
- [x] Revert prop `canDrag` di `bento-card-wrapper.tsx` & `bottom-dock.tsx`
- [x] `sanitize.ts`: izinkan & validasi `mobile_grid_*`
- [x] Verifikasi `tsc` + `lint` + uji unit proyeksi

## Catatan perubahan (file & simbol)

| File | Simbol / perubahan |
|---|---|
| `src/types/bento.ts` | `GridPosition.mobile_grid_x`, `GridPosition.mobile_grid_y` |
| `src/lib/bento/constants.ts` | `MOBILE_COLS = 2` |
| `src/lib/bento/grid-engine.ts` | `hasMobileLayout`, `projectMobileLayout`, `mobileViewOf`, `applyMobileLayout` |
| `src/stores/bento-stores.ts` | `LayoutView`; `setMobileLayout`; `addItem(type, userId, target, view)`; `resizeItem` me-resolve layout mobile bila sudah dikustomisasi |
| `src/components/bento/bento-grid.tsx` | `isMobileView`; `baseItems` = `mobileViewOf(...)` di view 2 kolom; `handleDragEnd` → `setMobileLayout` / `setLayoutItems` sesuai view; guard 2 kolom dari plan 08 dihapus |
| `src/components/bento/bento-card-wrapper.tsx`, `bottom-dock.tsx` | prop `canDrag`/`canDragPalette` dari plan 08 di-revert (kembali seperti semula) |
| `src/lib/bento/sanitize.ts` | `gridOf` menerima `mobile_grid_x` (0..1) + `mobile_grid_y`, hanya kalau berpasangan |

### Verifikasi
- `pnpm exec tsc --noEmit` dan `pnpm lint` hijau.
- Uji store hasil kompilasi (zustand asli): auto-flow mobile mengikuti urutan desktop; drag di mobile hanya mengubah `mobile_grid_*` (desktop identik); drag desktop tidak mengubah koordinat mobile; resize 2×2 dan tambah kartu via palette mobile tanpa tumpang tindih di kedua layout; sanitizer membuang pasangan mobile yang tidak lengkap/di luar batas.
- **Belum diuji di browser.**

### Catatan perilaku
- Sekali owner memindahkan kartu di mobile, layout mobile "dibekukan": perubahan urutan di desktop tidak lagi memengaruhi mobile. Kartu baru yang ditambahkan dari desktop masuk ke sel kosong pertama di mobile.
- Belum ada tombol "reset layout mobile" (kembali ikut desktop) — cukup hapus `mobile_grid_*` dari semua kartu bila nanti dibutuhkan.
