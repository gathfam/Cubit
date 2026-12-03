# Landing Page `/` Design Spec — Cubit

> **Status:** Disetujui (2026-12-04)  
> **Menggantikan:** Konsep 2-kolom awal di [`docs/plans/05-landing-page.md`](../../plans/05-landing-page.md)  
> **Dokumen terkait:** [`docs/DESIGN-SYSTEM.md`](../../DESIGN-SYSTEM.md) · [`docs/PRD.md`](../../PRD.md)

---

## 1. Intent & Alasan (Why)

Halaman `/` saat ini masih berupa placeholder polos. Pengguna menginginkan landing page yang langsung memikat (*hook*) lewat **tipografi display yang besar dan ramah** serta **animasi masuk yang playful dan lucu**, terinspirasi dari komposisi *rounded color slabs* pada poster referensi, namun jauh lebih tenang/tidak seramai referensi dan tetap setia pada identitas visual **Cubit**.

---

## 2. Goals, Non-Goals, & Anti-Goals

### Goals
- Memberikan *first-impression hook* instan lewat wordmark raksasa **"Cubit"** (`Fredoka`) dan animasi pantulan elastis GSAP.
- Menghadirkan struktur 4 section yang jelas dan lega: **Hero**, **Fitur** (2 blok informasi + 1 mini-playground interaktif), **CTA**, dan **Footer**.
- Memungkinkan pengunjung mencoba sensasi "mencubit" kartu Bento langsung di mini-playground `/` tanpa login (klik resize `1×1` ↔ `2×1`, ganti warna pastel, dan acak susunan dengan animasi GSAP `Flip`).
- Menyediakan CTA kontekstual sesuai status sesi (`Mulai Gratis` / `Klaim Username` / `Buka Playground-ku`) tanpa melanggar `cacheComponents: true`.

### Non-Goals
- Tidak menyimpan state mini-playground ke database atau `localStorage`.
- Tidak memakai engine drag-and-drop penuh (`@dnd-kit`) di halaman `/`.
- Tidak menambah library ikon atau animasi baru selain yang sudah ada di repo.

### Anti-Goals
- Tidak menumpuk stiker/starburst berlebihan di seluruh hero seperti poster referensi.
- Tidak memakai warna neon primer yang bertabrakan dengan nuansa bersih playground `/[username]`.
- Tidak memanggil `createClient()` di luar `<Suspense>` (menyebabkan error `blocking-prerender` saat `pnpm build`).
- Tidak terjadi *horizontal overflow* di layar mobile (`< 768px`).

---

## 3. Batasan Teknis (Constraints)

- **Framework:** Next.js `16.5.0` App Router dengan `cacheComponents: true` & `partialPrefetching: true`.
- **Styling:** Tailwind CSS v4 dengan token `@theme inline` di `src/app/globals.css`.
- **Ikon:** Wajib `@hugeicons/react` + `@hugeicons/core-free-icons` (dilarang menambah `lucide-react`).
- **Animasi:** GSAP (`gsap`, `@gsap/react`, `gsap/Flip`, `gsap/ScrollTrigger`) wajib dibungkus `gsap.matchMedia()` untuk `(prefers-reduced-motion: no-preference)` dan memakai `contextSafe` untuk interaksi pointer.
- **Palet Warna Cubit:**
  - Kanvas: `#FCFCFD`
  - Aksen utama: `#8A2BE2` (hover `#7622C7`)
  - Pastel: Soft Violet `#F3E8FF`, Warm Butter `#FEF9C3`, Soft Mint `#ECFDF5`, Sky Mist `#EFF6FF`, Blush Rose `#FFF1F2`
  - Teks di atas slab pastel: gelap `#171717` demi kontras tinggi.

---

## 4. Pendekatan yang Dipertimbangkan (Approaches)

1. **Pendekatan A — Soft Cubit Poster *(Dipilih)*:**
   - Memadukan font display membulat **Fredoka** untuk headline/wordmark dengan **Figtree** untuk teks isi & kartu, memakai palet pastel + `#8A2BE2` Cubit dalam slab `rounded-3xl`, serta melengkapi section Fitur dengan mini-playground interaktif berbasis GSAP `Flip`.
   - *Trade-off:* Sangat menyatu dengan playground `/[username]` dan tetap rapi, meski tidak se-"teriak" warna primer neon referensi.
2. **Pendekatan B — Vivid Pop Slabs:**
   - Menaikkan saturasi warna blok agar lebih dekat ke energi poster cetak referensi.
   - *Alasan ditolak:* Terlalu kontras ketika pengguna berpindah ke halaman editor `/[username]` yang bernuansa putih-pastel bersih.
3. **Pendekatan C — Pure Figtree, Motion-First:**
   - Mengandalkan 100% Figtree tanpa font display tambahan.
   - *Alasan ditolak:* Daya tarik tipografi *playful/lucu* di Hero kurang terasa dibanding font display membulat.

---

## 5. Desain 4 Section yang Disepakati

Container utama memakai `max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex flex-col gap-3 sm:gap-4` di atas latar `#FCFCFD` dengan `overflow-x-clip`.

### 1. Hero (`#F3E8FF` Soft Violet Slab)
- **Top Bar menyatu:** Logo wordmark **Cubit** di kiri + `<Suspense fallback={<LandingNavAuthFallback />}><LandingNavAuth /></Suspense>` di kanan (`Masuk` + `Mulai Gratis` untuk tamu, atau `Buka Playground-ku` / `Klaim Username` untuk user login).
- **Tipografi Hook:** Wordmark raksasa **"Cubit"** (`font-display`, ukuran `clamp`) yang dirender per-huruf, disertai subheadline *"Susun portofolio bento-mu. Tinggal cubit, geser, jadi."*
- **Aksen Playful Terbatas (maks. 3–4 elemen):**
  - 1 pill label di atas wordmark: *"Portofolio tanpa ngoding"*
  - 2 stiker pill miring lembut: *"Gratis"* (aksen Warm Butter / Soft Mint) dan *"1 Link Unik"* (aksen Blush Rose / putih)
  - 1 tombol bulat `"scroll ↓"` yang melakukan *smooth scroll* ke `#fitur`.
- **Animasi GSAP:** Masuk per-huruf dengan `elastic.out`, stiker *pop-in* bergantian lalu mengambang pelan, dan tiap huruf bereaksi *pinch* (`scale`/`y`) saat di-hover atau ditekan (`contextSafe`).

### 2. Fitur (2 Baris Slab — `#fitur`)
- **Baris 1 (`grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4`):**
  - **Kiri — Blok `#8A2BE2` (teks putih):** Menampilkan 4 ukuran kartu Cubit (`1×1`, `2×1`, `1×2`, `2×2`) dengan skala tipografi bertingkat yang masuk dengan pantulan via `ScrollTrigger` (`once: true`).
  - **Kanan — Blok `#FEF9C3` (Warm Butter, teks `#171717`):** Copy ramah tentang 3 keunggulan utama (*Drag & Drop bebas*, *Auto-Save otomatis 2,5 detik*, *Satu link publik siap bagi*) + ornamen garis-titik elastis minimalis di bagian bawah.
- **Baris 2 — Blok Lebar Penuh `#EFF6FF` (Sky Mist): Mini-Playground Interaktif (*"Coba cubit langsung!"*)**
  - Grid Bento mini (`grid-cols-2 md:grid-cols-4`, *local state* saja) berisi 4 kartu contoh:
    1. Kartu **GitHub** (ikon + handle)
    2. Kartu **Catatan Pastel** (dengan 4 *color dot* interaktif dari palet Cubit: `#FFFFFF`, `#F3E8FF`, `#FEF9C3`, `#ECFDF5`)
    3. Kartu **Instagram / Sosial**
    4. Kartu **Status / Karya**
  - **Interaksi:**
    - Klik kartu → efek *pinch* tekan + toggle ukuran (`1×1` ↔ `2×1`) dengan animasi **GSAP `Flip`**.
    - Klik *color dot* pada kartu catatan → mengganti warna latar secara instan (`e.stopPropagation()` agar tidak memicu resize).
    - Tombol **"Acak Susunan"** → mengocok urutan 4 kartu di state lokal menggunakan **GSAP `Flip`**.

### 3. CTA (2 Bagian dalam Slab)
- **Kiri — Blok `#ECFDF5` (Soft Mint):** Headline ramah (*"Punya link sendiri dalam 1 menit."*) + teks ajakan singkat klaim username unik.
- **Kanan — Focal CTA `#8A2BE2`:** Tombol besar berbentuk *scalloped/soft-burst* (SVG 12-lobe lembut) yang membal & berputar halus saat hover, dibungkus `<Suspense fallback={<LandingCtaActionFallback />}><LandingCtaAction /></Suspense>`:
  - Tamu → **"Mulai Gratis"** (`/register`) + tautan kecil *"Sudah punya akun? Masuk"* (`/login`).
  - Login tanpa username → **"Klaim Username"** (`/onboarding`).
  - Login dengan username → **"Buka Playground"** (`/[username]`).

### 4. Footer
- Satu baris sangat ringkas di bawah slab CTA: `© 2026 Cubit · Bento Portfolio Builder` di kiri dan tautan ringan `Masuk · Daftar` di kanan.

---

## 6. Keputusan Builder (Default yang Disepakati)

- **Display Font:** `Fredoka` (`weight: ["500", "600", "700"]`) via `next/font/google` dengan CSS variable `--font-display`.
- **Navigasi Atas:** Menyatu ringan di dalam slab Hero agar struktur halaman tetap 4 section bersih.
- **Mini-Playground Shuffle:** Menyertakan tombol **"Acak Susunan"** untuk mendemonstrasikan transisi tata letak `Flip` secara instan.
