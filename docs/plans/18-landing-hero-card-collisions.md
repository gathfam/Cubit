# Landing Hero Default Constellation & 2D Collision Physics Plan

> **For agentic workers:** Align default Hero floating card positions/states to reference screenshot and add real-time 2D collision push physics on `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Menyamakan posisi dan state awal ke-6 floating card di `HeroSection` dengan komposisi yang diinginkan user (`GitHub`, `Catatan Pastel` putih, `Geometri Ungu`, `Ukuran 1×2`, `Auto-save`, dan `cubit.app/kamu`), serta menambahkan sistem *collision physics* 2D real-time sehingga kartu yang bertabrakan akan saling mendorong secara halus.

**Architecture:** Menggunakan solver tumbukan AABB 3-pass berbasis `gsap.ticker` di dalam `useGSAP` yang melacak kecepatan tiap `[data-float-card]`, mengintegrasikan dorongan dengan gesekan, memantulkan di batas area Hero (`clampCardToHero`), dan memicu wobble taktil pada `[data-float-bob]` saat bertabrakan tanpa mengganggu bobbing maupun drag `Draggable` + `InertiaPlugin`.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`, `Draggable`, `InertiaPlugin`, `gsap.ticker`), Hugeicons.

---

### Task 1: Posisi Default & Fisika Tabrakan 2D di `HeroSection`

**Files & Symbols:**
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`, `CardPhysicsState`, `clampCardToHero`, `triggerBumpFeedback`)

- [x] **Step 1:** Ubah state awal `noteBgHex` ke `"#FFFFFF"`, `sizeIdx` ke `2` (`1×2`), serta posisikan ke-6 kartu sesuai tata letak referensi pada gambar.
- [x] **Step 2:** Tambahkan state fisika per-kartu, `clampCardToHero`, `triggerBumpFeedback`, dan loop `gsap.ticker` dengan 3-pass AABB overlap solver yang mendorong kartu lain baik saat di-drag langsung, dilempar (`onThrowUpdate`), maupun saat kartu `Ukuran` berubah dimensi.
- [x] **Step 3:** Pastikan `gsap.ticker.remove` dan `draggables.forEach((d) => d.kill())` dibersihkan rapi di cleanup `useGSAP`.

---

### Task 2: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.
