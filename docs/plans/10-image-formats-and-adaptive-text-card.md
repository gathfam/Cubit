# Image Formats & Adaptive TextCard Implementation Plan

> **For agentic workers:** Execute task-by-task and document every created/modified file and symbol.

**Goal:** Memperluas dukungan format unggah gambar (`PNG, JPG, JPEG, JFIF, WebP, GIF, AVIF`) di `AvatarEditor` dan `ImageCard` dengan *fallback* ekstensi nama file serta `contentType` eksplisit, dan membuat ukuran teks pada `TextCard` beradaptasi sesuai ukuran kartu (`1×1`, `2×1`, `1×2`, `2×2`) termasuk tampilan *title-only* yang besar dan tebal hampir memenuhi kartu.

**Architecture:** Menyatukan logika validasi dan resolusi MIME/ekstensi gambar ke `src/lib/bento/image-upload.ts` (`resolveImageUploadMeta`), lalu menghubungkannya ke `AvatarEditor` dan `ImageCard`. Di `TextCard`, skala tipografi dan batas *clamp* dikendalikan lewat peta ukuran `SIZE_TYPOGRAPHY` serta fungsi `getTitleOnlyClass` yang menyesuaikan ukuran font dan panjang judul ketika hanya `title` yang terisi.

**Tech Stack:** TypeScript, React 19, Tailwind CSS v4, Supabase Storage.

---

### Task 1: Helper & Dukungan Format Gambar Luas

**Files & Symbols:**
- Create: `src/lib/bento/image-upload.ts` (`MAX_IMAGE_BYTES`, `IMAGE_ACCEPT_ATTR`, `SUPPORTED_IMAGE_FORMATS_LABEL`, `resolveImageUploadMeta`)
- Modify: `src/components/profile/avatar-editor.tsx` (`handleFileChange`, `<input type="file">`)
- Modify: `src/components/bento/cards/image-card.tsx` (`handleFileSelect`, `<input type="file">`)

- [x] **Step 1: Buat `src/lib/bento/image-upload.ts` dengan daftar MIME dan *fallback* ekstensi file (`.png`, `.jpg`, `.jpeg`, `.jfif`, `.jpe`, `.webp`, `.gif`, `.avif`).**
- [x] **Step 2: Perbarui `AvatarEditor` agar menggunakan helper baru beserta `contentType` pada Supabase Storage upload.**
- [x] **Step 3: Perbarui `ImageCard` agar menggunakan helper baru beserta `contentType` pada Supabase Storage upload.**

---

### Task 2: Tipografi Adaptif pada `TextCard`

**Files & Symbols:**
- Modify: `src/components/bento/cards/text-card.tsx` (`SIZE_TYPOGRAPHY`, `getTitleOnlyClass`, `TextCard`)

- [x] **Step 1: Definisikan `SIZE_TYPOGRAPHY` untuk ukuran `1x1`, `2x1`, `1x2`, `2x2` dan `getTitleOnlyClass` saat hanya `title` yang terisi.**
- [x] **Step 2: Perbarui mode edit dan mode tampil di `TextCard` agar semua ukuran mendukung judul dan isi, serta *title-only* tampil besar, tebal (`font-heading`), dan terpusat mengisi kartu.**

---

### Task 3: Verifikasi Tipe & Lint

- [x] **Step 1: Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint`, pastikan exit code `0` tanpa error/warning.**
