# TextCard Alignment Implementation Plan

> **For agentic workers:** Execute task-by-task and document all modified files and symbols.

**Goal:** Menambahkan pilihan perataan teks (*text alignment*: rata kiri, tengah, kanan) pada `TextCard` dengan persistensi penuh melalui JSONB `TextContent`.

**Architecture:** Menambahkan tipe union `TextAlign` dan field opsional `text_align` pada `TextContent` di `src/types/bento.ts`, lalu menambahkan 3 tombol kontrol perataan (`ALIGN_OPTIONS`, `ALIGN_CLASS`) pada toolbar mengambang `TextCard` serta menerapkan kelas perataan baik di mode edit maupun mode tampil.

**Tech Stack:** TypeScript, React 19, Hugeicons, Tailwind CSS v4.

---

### Task 1: Tipe & Persistensi `TextAlign`

**Files & Symbols:**
- Modify: `src/types/bento.ts` (`TextAlign`, `TextContent`)

- [x] **Step 1: Tambahkan `export type TextAlign = 'left' | 'center' | 'right';` dan `text_align?: TextAlign;` pada `TextContent`.**

---

### Task 2: Kontrol & Tampilan Alignment di `TextCard`

**Files & Symbols:**
- Modify: `src/components/bento/cards/text-card.tsx` (`ALIGN_OPTIONS`, `ALIGN_CLASS`, `TextCard`)

- [x] **Step 1: Import `TextAlign` dan ikon `TextAlignLeftIcon`, `TextAlignCenterIcon`, `TextAlignRightIcon` dari Hugeicons.**
- [x] **Step 2: Tambahkan tombol alignment di toolbar `TextCard` (tetap terlihat & tidak mem-blur input saat mode edit) dan terapkan `ALIGN_CLASS[align]` ke mode edit, placeholder kosong, mode *title-only*, dan mode judul + isi.**

---

### Task 3: Verifikasi Tipe & Lint

- [x] **Step 1: Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint`, pastikan exit code `0` tanpa error/warning.**
