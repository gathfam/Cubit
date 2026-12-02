# Adaptive Bento Widgets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengimplementasikan 3 widget MVP (`SocialCard`, `TextCard`, `ImageCard`) yang masing-masing beradaptasi pada 4 ukuran (`1×1`, `2×1`, `1×2`, `2×2`) beserta kemampuan edit *inline* untuk pemilik.

**Architecture:** Menambahkan action `updateItemContent` di `useBentoStore`, meneruskan `col_span`, `row_span`, dan `isOwner` ke setiap widget dari `BentoGrid`, serta menjaga `BentoCardWrapper` sebagai pembungkus tunggal untuk ukuran, toolbar, dan animasi GSAP.

**Tech Stack:** React 19, TypeScript, Zustand, Hugeicons, Supabase Storage (`bento-images`), Tailwind CSS v4.

**Spec:** [`docs/PRD.md`](../PRD.md) · [`docs/WIREFRAME.md`](../WIREFRAME.md) (Bagian 4.3 & 4.4) · [`docs/DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)

## Global Constraints
- Gunakan ikon dari `@hugeicons/react` dan `@hugeicons/core-free-icons`.
- Semua field `content` memakai snake_case sesuai `src/types/bento.ts` (`custom_title`, `bg_color`, `image_url`, `alt_text`).
- Path upload di bucket `bento-images` wajib berformat `<user_id>/<filename>` sesuai Storage RLS policy.
- Mutasi state tetap 0ms di Zustand dan menandai `isDirty: true`.

## Review Focus
- Kartu `1×1` tidak boleh meluber/terpotong teksnya saat judul atau URL panjang.
- Klik di dalam area edit (`input`, `textarea`, color dot) saat `isOwner` tidak boleh memicu navigasi link `<a>` atau drag-and-drop.
- Upload gambar >2MB atau tipe non-gambar harus ditolak dengan pesan jelas (toast `sonner`).
- Kartu tanpa gambar / tanpa teks tetap tampil rapi sebagai *empty state* yang mengundang interaksi pemilik.

---

### Task 1: Tambah `updateItemContent` di `useBentoStore`

**Files:**
- Modify: `src/stores/bento-stores.ts`

**Interfaces:**
- Produces: `updateItemContent: (id: string, content: BentoItem["content"]) => void` di `useBentoStore`.

- [ ] **Step 1: Tambahkan `updateItemContent` ke `bentoState` dan store**
  - Update item dengan `id` yang cocok menggunakan `...item, content` (di-narrow atau cast aman per tipe `BentoItem`) dan set `isDirty: true`.
- [ ] **Step 2: Verifikasi TypeScript**
  - Run: `pnpm exec tsc --noEmit`
  - Expected: 0 error.
- [ ] **Step 3: Commit**
  - Commit message: `feat: add updateItemContent action to bento store`

---

### Task 2: `SocialCard` Adaptif 4 Ukuran + Inline URL/Meta Editor

**Files:**
- Modify: `src/components/bento/cards/social-card.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

**Interfaces:**
- Consumes: `SocialContent`, `useBentoStore.updateItemContent`.
- Produces: `SocialCard({ itemId, content, col_span, row_span, isOwner })`.

- [ ] **Step 1: Buat helper deteksi platform otomatis dari URL**
  - Deteksi `github.com`, `linkedin.com`, `instagram.com`, `x.com`/`twitter.com`, `youtube.com`/`youtu.be`, fallback `custom`.
- [ ] **Step 2: Terapkan 4 varian layout di `SocialCard`**
  - `1×1`: Ikon brand dominan (`size-12 rounded-2xl`) + indikator panah kecil di pojok.
  - `2×1`: Baris horizontal (ikon kiri, judul & `@username` tengah, pill `Kunjungi ↗` kanan).
  - `1×2`: Susunan vertikal (ikon + label atas, `@username` tengah, tombol CTA bawah).
  - `2×2`: Hero showcase dengan tint warna lembut, ikon besar, judul, URL, dan tombol CTA.
- [ ] **Step 3: Tambahkan mode edit *inline* / popover ringkas khusus `isOwner`**
  - Tombol edit kecil di pojok atas (muncul saat hover) untuk mengubah `url`, `username`, dan `custom_title` lalu memanggil `updateItemContent`.
- [ ] **Step 4: Sambungkan props baru di `BentoGrid`**
  - Teruskan `itemId={item.id}`, `col_span={item.col_span}`, `row_span={item.row_span}`, `isOwner={isOwner}`.
- [ ] **Step 5: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 6: Commit**
  - Commit message: `feat: make SocialCard size-adaptive with inline editor`

---

### Task 3: `TextCard` Adaptif 4 Ukuran + Inline Edit + Pastel Picker

**Files:**
- Create: `src/components/bento/cards/text-card.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

**Interfaces:**
- Consumes: `TextContent`, `TEXT_COLOR_PRESETS` (`src/lib/bento/constants.ts`), `useBentoStore.updateItemContent`.
- Produces: `TextCard({ itemId, content, col_span, row_span, isOwner })`.

- [ ] **Step 1: Implementasikan 4 varian tampilan `TextCard`**
  - `1×1`: Fokus judul singkat / kutipan (`line-clamp-3`).
  - `2×1`: Judul 1 baris + body ringkas (`line-clamp-2`).
  - `1×2`: Judul + body lebih panjang (`line-clamp-6`).
  - `2×2`: Judul lebih besar + ruang paragraf penuh.
- [ ] **Step 2: Terapkan latar `content.bg_color` dan teks kontras gelap**
  - Pastikan kartu berlatar pastel tetap terbaca jelas (termasuk saat tema dark mode aktif).
- [ ] **Step 3: Tambahkan *inline editing* & *color dot picker* untuk `isOwner`**
  - Elemen native `<input>` / `<textarea>` transparan (pola sama dengan `EditableField`), update store saat berubah/blur, plus deretan dot warna dari `TEXT_COLOR_PRESETS`.
- [ ] **Step 4: Sambungkan `TextCard` di `BentoGrid`**
  - Ganti placeholder `case "text"` di `renderCardContent`.
- [ ] **Step 5: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 6: Commit**
  - Commit message: `feat: add size-adaptive TextCard with inline editing and pastel presets`

---

### Task 4: `ImageCard` Adaptif 4 Ukuran + Upload Storage (`bento-images`)

**Files:**
- Create: `src/components/bento/cards/image-card.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

**Interfaces:**
- Consumes: `ImageContent`, `createClient` (`@/lib/supabase/client`), `useBentoStore.updateItemContent`.
- Produces: `ImageCard({ itemId, userId, content, col_span, row_span, isOwner })`.

- [ ] **Step 1: Implementasikan 4 varian tampilan `ImageCard`**
  - `1×1`: Full-bleed `object-cover`, caption disembunyikan (atau tampil saat hover).
  - `2×1`: Wide banner + pill caption di pojok kiri bawah (`backdrop-blur`).
  - `1×2` & `2×2`: Full-bleed + gradient bawah (`from-black/60`) + caption jelas.
- [ ] **Step 2: Implementasikan upload ke Supabase Storage bucket `bento-images`**
  - Validasi tipe gambar (PNG/JPG/WebP) dan ukuran maks 2MB.
  - Upload ke path `${userId}/${crypto.randomUUID()}.${ext}`, ambil `getPublicUrl`, lalu update store via `updateItemContent`.
  - Tampilkan error via `toast.error` (`sonner`) jika gagal.
- [ ] **Step 3: Tambahkan input caption *inline* & tombol ganti gambar untuk `isOwner`**
  - Saat `image_url` kosong, tampilkan dropzone/tombol pilih gambar yang bersih.
- [ ] **Step 4: Sambungkan `ImageCard` di `BentoGrid`**
  - Ganti placeholder `case "image"` di `renderCardContent`.
- [ ] **Step 5: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 6: Commit**
  - Commit message: `feat: add size-adaptive ImageCard with Supabase Storage upload`
