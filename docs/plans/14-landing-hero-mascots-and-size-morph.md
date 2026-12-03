# Landing Hero Mascots, Pinch Cursor & Size Morph Implementation Plan

> **For agentic workers:** Apply landing page refinements on branch `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Menambahkan animasi kartu yang berubah ukuran otomatis `1×1` hingga `2×2` di blok fitur ungu, menghilangkan tanda em-dash (`—`) dari copywriting landing page, serta menghadirkan maskot blok/kubus lucu yang melayang dan animasi kursor sedang mencubit elemen di Hero.

**Architecture:** Menggunakan state siklus `activeSizeIdx` di `FeatureSlabs` yang menggerakkan kartu preview `[data-morph-card]` dengan GSAP `elastic.out`, serta membangun maskot vektor SVG khusus + timeline GSAP looping kursor mencubit di `HeroSection` di dalam `gsap.matchMedia()` untuk `prefers-reduced-motion`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`, `ScrollTrigger`), Hugeicons.

---

### Task 1: Hapus Em-Dash (`—`) dari Copywriting Landing

**Files & Symbols:**
- Modify: `src/app/layout.tsx` (`metadata`)
- Modify: `src/components/landing/mini-playground.tsx` (`MiniPlayground`)
- Modify: `src/components/landing/feature-slabs.tsx` (`FeatureSlabs`)

- [x] **Step 1:** Ganti `"Cubit — Bento Portfolio Builder"` menjadi `"Cubit | Bento Portfolio Builder"` di `src/app/layout.tsx`.
- [x] **Step 2:** Hapus em-dash pada deskripsi `MiniPlayground` dan caption `FeatureSlabs`.

---

### Task 2: Animasi Kartu Berubah Ukuran `1×1` sampai `2×2` di `FeatureSlabs`

**Files & Symbols:**
- Modify: `src/components/landing/feature-slabs.tsx` (`FeatureSlabs`, `SIZE_TIERS`)

- [x] **Step 1:** Tambahkan state `activeSizeIdx` yang berputar otomatis `1×1 → 2×1 → 1×2 → 2×2` (dan bisa diklik manual lewat daftar ukuran di sebelah kiri).
- [x] **Step 2:** Render preview grid `2×2` dengan kartu putih `[data-morph-card]` yang berubah dimensi dan tata letak kontennya secara elastis lewat `useGSAP`.

---

### Task 3: Maskot Blok/Kubus Melayang & Animasi Kursor Mencubit di `HeroSection`

**Files & Symbols:**
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`)

- [x] **Step 1:** Tambahkan 4 maskot blok/kubus SVG lucu (`#FEF9C3`, `#8A2BE2` isometrik, `#ECFDF5`, `#FFF1F2`) yang melayang halus mengelilingi wordmark `Cubit` tanpa menyebabkan horizontal overflow.
- [x] **Step 2:** Tambahkan animasi GSAP looping kursor tangan SVG (`[data-hero-pinch-cursor]`) yang mendekat, mencubit kubus `#FEF9C3` (ekspresi wajah kaget lucu + percikan cubitan), lalu melepasnya membal elastis.

---

### Task 4: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan di branch `feat/main_page`.
