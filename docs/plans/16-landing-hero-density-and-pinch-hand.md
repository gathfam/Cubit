# Landing Hero Mascots Density & Two-Finger Pinch Implementation Plan

> **For agentic workers:** Upgrade `HeroSection` composition and two-finger pinch cursor animation on branch `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Mengisi komposisi Hero agar tidak terasa kosong di desktop dengan lingkaran maskot blok/kubus Bento lucu yang seimbang, tekstur kanvas dot-grid halus, serta animasi kursor dua jari yang jelas terlihat mencubit elemen baik di desktop maupun mobile.

**Architecture:** Memusatkan panggung maskot di dalam `max-w-5xl` agar maskot membingkai wordmark `Cubit` secara proporsional di layar lebar, memisahkan target animasi masuk (`[data-pinch-stage]`) dari target timeline cubitan (`[data-pinch-cube]`) untuk mencegah konflik `clearProps`, serta membangun SVG tangan dua jari berartikulasi (`[data-pinch-index]` & `[data-pinch-thumb]` dengan `svgOrigin`).

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`), Hugeicons.

---

### Task 1: Komposisi Maskot Hero & Animasi Mencubit Dua Jari

**Files & Symbols:**
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`)

- [x] **Step 1:** Tambahkan latar tekstur dot-grid halus (`radial-gradient`) dan bungkus panggung Hero dengan `max-w-5xl` agar komposisi maskot di desktop tetap rapat dan seimbang.
- [x] **Step 2:** Lengkapi ring maskot blok/kubus SVG lucu di sisi kiri, kanan, dan sudut (kubus isometrik ungu, balok `2×1` mint, kubus sky mist, kubus putih aksen, kubus blush rose, mini-kubus geometris, dan kubus kuning target cubitan).
- [x] **Step 3:** Bangun SVG kursor tangan dua jari berartikulasi (`[data-pinch-index]`, `[data-pinch-thumb]`, `[data-pinch-palm]`) dan timeline `pinchTl` yang membuka lebar, mendekat, menjepit/mencubit kubus, mengangkat & menggoyangkan, lalu melepasnya dengan pantulan jelly elastis di desktop maupun mobile.

---

### Task 2: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.
