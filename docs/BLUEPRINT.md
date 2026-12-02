# 🍱 Bento Portfolio Builder — Engineering Blueprint

> Living document. Update the **Progress Tracker** section after every work session so a
> future session can resume without re-discovery.

Dokumen ini adalah cetak biru (*blueprint*) rekayasa perangkat lunak lengkap untuk proyek portofolio **Interactive Bento Portfolio Builder** (terinspirasi dari Bento.me).

---

## 1. 📋 Project Plan & Scope

### Tech Stack
* **Frontend & Framework:** Next.js (App Router, TypeScript)
* **Styling & UI Components:** Tailwind CSS + `shadcn/ui` + Lucide Icons
* **Drag & Drop / Grid Engine:** `@dnd-kit/core` & `@dnd-kit/sortable`
* **State Management (Client Editor):** Zustand (dengan fitur *Debounced Auto-Save*)
* **Backend & Database:** Supabase (PostgreSQL + `JSONB`, Supabase Auth, Supabase Storage Bucket)

### Pembagian Fase Pengerjaan (Milestones)

| Fase | Fokus Utama | Deliverables (Fitur yang Diselesaikan) |
| :--- | :--- | :--- |
| **Fase 1: Foundation & Profile** | Setup proyek, autentikasi, dan profil dasar | • Inisialisasi Next.js + Tailwind + `shadcn/ui` + Supabase Client<br>• Skema Database SQL (`profiles` & `bento_items`) + RLS Policies<br>• Autentikasi (Login/Register) & klaim `username` unik<br>• Komponen **Profile Header** (Avatar upload, Display Name, Bio) |
| **Fase 2: Bento Grid Engine (MVP)** | Sistem grid interaktif & 3 widget utama | • Komponen **`BentoCardWrapper`** (Ukuran `1x1`, `2x1`, `1x2`, `2x2`, tombol Hapus & Resize)<br>• **Drag-and-Drop** pengurutan posisi kotak<br>• **Widget 1 (`SocialCard`):** Link sosmed dengan deteksi ikon & warna brand otomatis<br>• **Widget 2 (`TextCard`):** Catatan/teks dengan *inline editing* & pilihan warna latar<br>• **Widget 3 (`ImageCard`):** Upload gambar ke Supabase Storage + caption |
| **Fase 3: Auto-Save & Public View** | Optimasi performa, penyimpanan otomatis, & halaman publik | • **Debounced Batch Save** (simpan otomatis setelah user *idle* 2.5 detik)<br>• Mode **Public Read-Only (`/[username]`)** dengan Server-Side Rendering (SSR)<br>• Toggle **Desktop vs Mobile Preview** di Floating Toolbar<br>• Dynamic OpenGraph Meta Tags untuk preview link saat dibagikan |
| **Fase 4: Polish (Post-MVP)** | Fitur pembeda tambahan untuk CV | • Widget tambahan (Spotify Embed / Map / GitHub Contributions)<br>• Dark/Light Mode Theme per profil<br>• Analytics sederhana (jumlah kunjungan & klik kartu) |

---

## 2. 🏗️ High-Level Design (HLD)

### Keputusan Arsitektur Utama
1. **Single-URL Context (`/[username]`):**
   * Jika dibuka oleh pengunjung (HR/Publik), Next.js merender halaman secara **SSR (Server-Side Rendering)** yang ringan dan cepat (*Read-Only*).
   * Jika dibuka oleh pemilik akun (terdeteksi lewat session **Supabase Auth**), halaman yang sama mengaktifkan **Editor Mode** (Floating Toolbar, Drag Handle, dan Inline Editing).
2. **Optimistic UI + Debounced Batch Update:**
   * Setiap perubahan ukuran atau geseran posisi kartu langsung mengubah *Local State* (Zustand) dalam **0ms**.
   * Timer *debounce* (2.5 detik) mencegah spam request ke server. Request hanya dikirim **1 kali secara gabungan (batch)** setelah user berhenti melakukan perubahan.
3. **Media Offloading (Object Storage):**
   * File gambar tidak disimpan di dalam tabel PostgreSQL, melainkan diunggah ke **Supabase Storage Bucket**. Tabel database hanya menyimpan string URL publiknya.

---

## 3. 🗄️ Entity Relationship Diagram (ERD)

Menggunakan pendekatan **Polymorphic JSONB** pada tabel `bento_items` agar tidak ada kolom `NULL` yang mubazir meskipun tiap widget memiliki struktur data yang berbeda.

* **`profiles`**: `id` (PK, FK ke `auth.users`), `username` (Unique), `display_name`, `bio`, `avatar_url`, `theme`, `created_at`, `updated_at`.
* **`bento_items`**: `id` (PK), `user_id` (FK ke `profiles.id`), `type` (`'social' | 'text' | 'image'`), `position_order` (int), `col_span` (`1 | 2`), `row_span` (`1 | 2`), `content` (`JSONB`), `created_at`, `updated_at`.

---

## 4. ⚙️ Low-Level Design (LLD)

### Kontrak Data TypeScript (Discriminated Union untuk `JSONB`)

```typescript
export type BentoSize = {
  colSpan: 1 | 2;
  rowSpan: 1 | 2;
};

export interface SocialContent {
  platform: 'github' | 'linkedin' | 'instagram' | 'twitter' | 'youtube' | 'custom';
  url: string;
  username: string;
  customTitle?: string;
}

export interface TextContent {
  title: string;
  body: string;
  bgColor?: string;
}

export interface ImageContent {
  imageUrl: string;
  caption?: string;
  altText?: string;
}

export type BentoItem = {
  id: string;
  userId: string;
  positionOrder: number;
  colSpan: 1 | 2;
  rowSpan: 1 | 2;
} & (
  | { type: 'social'; content: SocialContent }
  | { type: 'text'; content: TextContent }
  | { type: 'image'; content: ImageContent }
);
```

---

## 5. ✅ Progress Tracker

> **Aturan untuk sesi berikutnya:** baca file ini dulu, lalu perbarui tabel di bawah sebelum
> menutup sesi. Tandai deliverable yang selesai dengan `[x]`.
> Catatan naratif, konsep, dan alasan tiap keputusan ada di [`SESSION-LOG.md`](./SESSION-LOG.md).

### Status ringkas
- **Fase aktif:** Fase 4 (Polish & Landing Page — Fase 2 & Fase 3 selesai)
- **Update terakhir (2026-12-03):** Menuntaskan Fase 2 & Fase 3 (2D grid placement engine + physical snapping, GSAP pinch/Flip/bubble-pop animations, cross-browser `readGridMetrics`, `BottomDock` + debounced auto-save + preview desktop/mobile/visitor, `SocialCard` metadata & favicon, `ImageCard` multi-format, `TextCard` tipografi adaptif + text alignment + floating toolbar atas, serta `AvatarEditor` radial popup + transisi URL + dialog konfirmasi). Detail tabel lengkap ada di [`docs/SESSION-LOG.md`](./SESSION-LOG.md).
- **Blocker:** tidak ada.
- **Berikutnya:** implementasi Landing Page (`docs/plans/05-landing-page.md`), `PinchCursor` (`docs/plans/07-pinch-motion-custom-cursor.md`), serta fitur Fase 4 (widget tambahan, tema dark/light per profil, analytics).

### Fase 1: Foundation & Profile
- [x] Inisialisasi Next.js (App Router, TS, Turbopack) + Tailwind CSS v4 + `shadcn/ui`
- [x] Install deps: `@supabase/supabase-js`, `@supabase/ssr`, `zustand`, `@dnd-kit/{core,sortable,utilities}`
- [x] Supabase client (`src/lib/supabase/client.ts` browser, `server.ts` server, `config.ts`) + session refresh & route guard di `src/proxy.ts`
- [x] Isi `.env.local` (URL + publishable key)
- [x] Jalankan SQL `supabase/migrations/20261021000000_init_schema.sql`
  - Terverifikasi: `GET /rest/v1/profiles` & `/bento_items` → `200 []`
  - Terverifikasi (setelah hardening grant): anon `SELECT` = `200`; anon `INSERT`/`UPDATE`/`DELETE` = `42501 permission denied`. Grant berlebih (TRUNCATE/REFERENCES/TRIGGER) sudah dicabut dari `anon` & `authenticated`.
- [x] Skema Database SQL (`profiles` & `bento_items`) + RLS Policies + triggers + Storage buckets (`avatars`, `bento-images`)
- [x] Kontrak tipe: `src/types/bento.ts` (domain) + `src/types/database.ts` (DB rows) + `src/types/auth.ts`
- [x] Autentikasi (Login/Register) & klaim `username` unik
  - `src/app/(auth)/actions.ts` → `signIn`, `signUp`, `signOut`
  - `src/app/onboarding/actions.ts` → `claimUsername` (deteksi `23505` = username terpakai)
  - Halaman: `(auth)/login`, `(auth)/register`, `onboarding`
  - Landing `/` masih placeholder — belum ada link logout/editor
- [x] Komponen Profile Header (Avatar upload, Display Name, Bio)
  - [x] Tampilan read-only: `src/components/profile/profile-header.tsx` (avatar + fallback inisial, nama jatuh ke `username`, bio hanya dirender kalau ada)
  - [x] Halaman `/[username]` dengan 2 kolom: kiri profil, kanan placeholder grid bento (grid-nya masuk Fase 2)
  - [x] Edit inline nama & bio: `editable-field.tsx` + `updateProfileField` di `src/app/[username]/actions.ts`. Simpan saat blur, Escape batal, tanpa tombol, elemen native supaya tampilannya identik dengan teks. Pengecekan pemilik di client.
  - [x] Avatar: unggah file **dan** dari URL (dua pintu masuk, satu field `avatar_url`).
    - [x] `ProfileHeader` mendeteksi pemilik di client + tombol keluar (`src/components/auth/sign-out-button.tsx`)
    - [x] `src/components/profile/avatar-editor.tsx` — klik avatar, pilih unggah/URL, fallback inisial
    - [x] Server Action `updateAvatarUrl` + helper `readStoragePath` (non-export) di `src/app/[username]/actions.ts`
    - [x] Pasang `AvatarEditor` di `ProfileHeader`, hanya untuk pemilik
    - [x] Uji manual: unggah PNG/JPG/WebP, tempel URL `https`, ganti avatar (file lama terhapus), file >2MB gagal
  - Bucket `avatars` terbukti ada lewat unggahan. `bento-images` belum dipakai, jadi belum terverifikasi.

### Fase 2: Bento Grid Engine (MVP)
- [x] `BentoCardWrapper` (ukuran 1x1/2x1/1x2/2x2, hapus & resize + animasi GSAP `Flip`, *local state* Zustand)
- [x] Drag-and-Drop urutan posisi kartu
- [x] Widget `SocialCard`
- [x] Widget `TextCard`
- [x] Widget `ImageCard` (upload ke Supabase Storage + caption)

### Fase 3: Auto-Save & Public View
- [x] Debounced Batch Save (idle 2.5s)
- [x] Public Read-Only `/[username]` (SSR)
- [x] Toggle Desktop vs Mobile Preview
- [x] Dynamic OpenGraph Meta Tags

### Fase 4: Polish (Post-MVP)
- [ ] Widget tambahan (Spotify / Map / GitHub Contributions)
- [ ] Dark/Light Mode Theme per profil
- [ ] Analytics sederhana (kunjungan & klik kartu)

### Utang teknis & keputusan yang menggantung
- **[DITUNDA] `theme`: `ProfileTheme` vs `string`.** Di DB, `theme` bertipe `text`, sehingga tipe generated-nya `string`. Tapi `src/types/bento.ts` memakai union `'light' | 'dark' | 'system'`. Begitu `getProfileByUsername` diberi tipe kembalian eksplisit `Promise<Profile | null>`, akan muncul error tipe di `theme`. Dua pilihan: persempit nilainya di DAL (pastikan benar salah satu dari tiga), atau longgarkan tipe jadi `string` saja. *Ditunda atas permintaan user, dikerjakan setelah halaman `/[username]` selesai.*
- **Nama field di dalam `content` (JSONB).** `custom_title`, `bg_color`, dan `alt_text` ikut dijadikan snake_case agar konsisten dengan field lain. Padahal field JSONB bukan kolom DB, jadi penamaannya bebas. Kalau lebih suka camelCase di bagian itu saja, aman untuk dikembalikan.
- **`getProfileByUsername`** sudah dipakai di `/[username]`, tapi belum punya tipe kembalian eksplisit. Kontrak yang disepakati: lempar error untuk kegagalan, kembalikan `null` untuk tidak ketemu.
- **[PERLU KEPUTUSAN] Status 404 halaman `/[username]` terkirim sebagai `200`.** Karena PPR (`cacheComponents`), static shell dikirim lebih dulu, jadi status HTTP sudah terkunci `200` sebelum lookup profil selesai. `notFound()` tetap menampilkan UI not-found, tapi statusnya tetap `200`. Terbukti saat diuji: `GET /nonexistent-user-xyz` → `200`, dengan header `x-nextjs-prerender: 1` dan `x-nextjs-postponed: 1`. `export const instant = false` TIDAK memperbaikinya (docs: *"does not force the route to be dynamic"*). Opsi: (a) terima untuk sementara; (b) matikan `cacheComponents`/`partialPrefetching` secara global (kehilangan PPR); (c) cek keberadaan username di `proxy.ts` lalu kembalikan 404 dari sana (menambah 1 query per request).
- **`ProfileHeader` sekarang punya mode pemilik penuh.** Nama dan bio memakai `EditableField`; avatar memakai `AvatarEditor`. Pengunjung tetap melihat versi read-only. Komponen ini membaca sesi di client (`supabase.auth.getSession()`) untuk menentukan `isOwner`.
- **Avatar belum diuji end-to-end.** Kode lolos `tsc` dan lint, tetapi unggah ke bucket, penggantian file lama, dan tampilan di browser belum diverifikasi. Bucket `avatars` juga belum dicek manual di Dashboard → Storage.
- **Catatan tipe Supabase.** `update()` di `@supabase/postgrest-js` 2.118 menerima argumen string tanpa error tipe, sehingga `.update("avatar_url")` bisa lolos typecheck. Nilai kolom tetap diperiksa (`avatar_url: 123` ditolak). Bentuk argumen objek harus dijaga manual.

### Catatan teknis sesi berjalan
- `package.json` sempat ter-truncate jadi 0 byte; direkonstruksi dari `pnpm-lock.yaml`. **Jangan menghapus lockfile.**
- UI components yang sudah ter-generate di `src/components/ui/`: `avatar`, `button`, `card`, `dropdown-menu`, `field`, `input`, `label`, `separator`, `sonner`, `textarea`.
- `components.json` → style `radix-maia`, iconLibrary **`hugeicons`**, alias `@/*` → `./src/*`.
- ✅ **Keputusan ikon:** pakai **`hugeicons`**, bukan Lucide. Blueprint yang menyebut "Lucide Icons" sudah dikoreksi. Jangan tambah `lucide-react`.
- **Next.js 16 breaking change:** `middleware.ts` → `src/proxy.ts`, export bernama `proxy`, runtime nodejs. `cookies()` async.
- **`cacheComponents: true` + `partialPrefetching: true` aktif** — konsekuensi penting:
  - Baca `cookies()` / session DI LUAR `<Suspense>` = **build error**. Pola wajib: halaman statis + konten session-dependent di dalam `<Suspense>` (lihat `src/app/onboarding/page.tsx`).
  - Auth page (`/login`, `/register`) sengaja dibuat **statis tanpa baca session**; redirect untuk user yang sudah login ditangani `proxy.ts`, bukan di page.
  - Route segment `runtime = 'edge'` dilarang. Data fetch defaultnya dinamis; cache opt-in via `use cache`.
- **PENTING soal GRANT (proyek ini masih perilaku LAMA):** tabel baru di `public` otomatis dapat SEMUA privilege untuk `anon`/`authenticated` (SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER). Perintah `GRANT` hanya menambah, tidak pernah mengurangi. Jadi `REVOKE ALL` WAJIB ditulis lebih dulu sebelum `GRANT`, kalau tidak `anon` tetap punya TRUNCATE — dan TRUNCATE tidak dilindungi RLS sama sekali. Lihat baris 150-159 di `supabase/migrations/20261021000000_init_schema.sql`.
  - Enforcement "tabel tidak auto-expose" jatuh 2026-10-30; proyek ini dibuat sebelum tanggal itu, jadi masih dapat grant lebar.
- **Validasi terakhir (2026-12-03):** `pnpm exec tsc --noEmit` dan `pnpm lint` hijau (0 error, 0 warning). Sudah diverifikasi juga pada 2026-10-25 lewat file uji sementara bahwa Supabase menolak `avatar_url: 123`, tetapi tidak menolak `.update("avatar_url")`.
- **Cara membedakan ditolak oleh grant vs oleh RLS** (berguna saat debugging):
  - `permission denied for table X` + `42501` → grant belum ada. Cek grant dulu, jangan langsung ubah policy.
  - `new row violates row-level security policy` + `42501` → grant ada, policy yang menahan.
  - `204` / `200` tapi 0 baris berubah → grant ada, RLS menyaring barisnya secara diam-diam (tanpa error).
- Storage bucket: `avatars` & `bento-images` (public read, owner-only write via `(storage.foldername(name))[1] = auth.uid()`).
- Belum ada Supabase CLI lokal → SQL dijalankan manual via SQL Editor. Nanti bisa `supabase gen types typescript --project-id <ref> > src/types/database.ts` untuk mengganti tipe hand-written.
