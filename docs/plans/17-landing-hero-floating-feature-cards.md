# Landing Hero Interactive Draggable Feature Cards Plan

> **For agentic workers:** Replace Hero mascots and pinch cursor with 6 varied-size, interactive, freely draggable floating feature cards on `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Menghapus seluruh elemen maskot dan animasi kursor cubit di `HeroSection`, lalu menggantinya dengan 6 floating bento card beraneka ukuran (`1×1`, `2×1`, `1×2`) yang mewakili fitur Cubit dan dapat di-drag bebas dengan fisika inersia GSAP serta berinteraksi langsung.

**Architecture:** Menggunakan GSAP `Draggable` + `InertiaPlugin` pada pembungkus luar `[data-float-card]` (terisolasi dari bobbing & efek tekan pada `[data-float-bob]`) di dalam batas kontainer Hero, dengan kontrol interaktif bertanda `data-clickable="true"` agar tombol di dalam kartu tetap mudah diklik tanpa memicu drag.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`, `Draggable`, `InertiaPlugin`), Hugeicons.

---

### Task 1: 6 Floating Feature Cards Interaktif & Bebas Geser di `HeroSection`

**Files & Symbols:**
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`, `SOCIAL_PLATFORMS`, `ART_SCENES`, `SIZE_OPTIONS`)

- [x] **Step 1:** Daftarkan `Draggable` dan `InertiaPlugin` dari GSAP (`useGSAP`, `Draggable`, `InertiaPlugin`) dan hapus seluruh maskot SVG + animasi kursor cubit sebelumnya.
- [x] **Step 2:** Buat 6 kartu fitur Cubit bervariasi ukuran (`Social Link 1×1`, `Catatan Pastel 2×1`, `Image Showcase 1×2`, `Modular Size Card` yang bisa resize `1×1`/`2×1`/`1×2`, `Auto-Save 2×1`, dan `Link Publik 2×1`) lengkap dengan interaksi langsung di dalam tiap kartu.
- [x] **Step 3:** Hubungkan `Draggable.create("[data-float-card]", ...)` dengan batas `heroRef.current`, inersia (saat reduced motion nonaktif), animasi angkat taktil saat ditekan/dilepas, dan cleanup `kill()` yang aman untuk React 19 StrictMode.

---

### Task 2: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.
