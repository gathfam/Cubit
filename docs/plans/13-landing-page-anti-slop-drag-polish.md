# Landing Page Anti-Slop & 2D Drag Polish Implementation Plan

> **For agentic workers:** Apply `/anti-slop-design` refinements and user-requested landing page upgrades without breaking `/[username]` or `cacheComponents: true`.

**Goal:** Membersihkan elemen kapsul dekoratif di landing page `/`, melebarkan kanvas ke full-screen ber-padding, mengganti blok fitur kanan dengan animasi drag-and-drop Bento yang berjalan otomatis, dan menyamakan `MiniPlayground` `/` dengan sistem drag 2D halaman user (`/[username]`) khusus mode drag saja.

**Architecture:** Mengekstrak `readGridMetrics` (`src/lib/bento/grid-metrics.ts`) dan `PinchedDragCard` (`src/components/bento/pinched-drag-card.tsx`) dari `BentoGrid` agar `MiniPlayground` berbagi mesin fisika & penempatan 2D (`grid-engine.ts`) yang identik secara DRY tanpa menyentuh store Zustand maupun database Supabase.

**Tech Stack:** Next.js 16 App Router (`cacheComponents: true`), React 19, TypeScript, Tailwind CSS v4, `@dnd-kit/core`, GSAP (`useGSAP`, `Flip`, `ScrollTrigger`), Hugeicons.

---

### Task 1: Ekstraksi Primitif Drag Bersama (`grid-metrics.ts` & `pinched-drag-card.tsx`)

**Files & Symbols:**
- Create: `src/lib/bento/grid-metrics.ts` (`DEFAULT_ROW_HEIGHT_PX`, `GridMetrics`, `readGridMetrics`)
- Create: `src/components/bento/pinched-drag-card.tsx` (`PinchedDragCard`)
- Modify: `src/components/bento/bento-grid.tsx` (ganti definisi inline dengan import dari modul bersama)

- [x] **Step 1:** Pindahkan `DEFAULT_ROW_HEIGHT_PX`, `GridMetrics`, dan `readGridMetrics` ke `src/lib/bento/grid-metrics.ts`.
- [x] **Step 2:** Pindahkan `PinchedDragCard` ke `src/components/bento/pinched-drag-card.tsx`.
- [x] **Step 3:** Perbarui `src/components/bento/bento-grid.tsx` untuk memakai import bersama.

---

### Task 2: Full-Width Layout & Anti-Slop Hero Cleanup

**Files & Symbols:**
- Modify: `src/app/page.tsx` (`Home`)
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`)

- [x] **Step 1:** Hapus `max-w-6xl mx-auto` pada `<main>` di `src/app/page.tsx` agar penuh selebar layar dengan padding tepi yang rapi (`px-3 py-3 sm:px-5 sm:py-5 lg:px-6 lg:py-6`).
- [x] **Step 2:** Hapus kapsul `"Portofolio tanpa ngoding"`, `"Gratis"`, `"1 Link Unik"`, dan animasi `[data-hero-sticker]` di `HeroSection`, atur tinggi Hero penuh satu viewport (`min-h-[calc(100svh-1.5rem)] sm:min-h-[calc(100svh-2.5rem)] lg:min-h-[calc(100svh-3rem)]`), serta pastikan `:focus-visible` dan `:active:scale-[0.97]` hadir pada tombol gulir.

---

### Task 3: Animasi Drag & Drop Otomatis pada `FeatureSlabs`

**Files & Symbols:**
- Modify: `src/components/landing/feature-slabs.tsx` (`FeatureSlabs`, `DEMO_SLAB_CARDS`)

- [x] **Step 1:** Hapus kapsul `"4 ukuran modular"` di blok ungu kiri.
- [x] **Step 2:** Ganti daftar bullet & ornamen garis-titik di blok kuning kanan dengan animasi otomatis blok Bento yang saling bergeser (*auto-playing drag-and-drop choreography* memakai GSAP timeline loop tanpa emoji mentah, menghormati `prefers-reduced-motion`).

---

### Task 4: `MiniPlayground` dengan Sistem Drag 2D Halaman User (Drag-Only)

**Files & Symbols:**
- Modify: `src/components/landing/mini-playground.tsx` (`MiniPlayground`, `DraggableDemoCard`, `DemoCardSurface`, `DEMO_PLAYGROUND_ITEMS`)

- [x] **Step 1:** Hapus kapsul `"Interaktif"`, tombol acak, *color dot*, dan toggle klik-resize.
- [x] **Step 2:** Implementasikan `DndContext` (`id="landing-playground-dnd"`), `PointerSensor`, `findBestPhysicalPlacement`, `resolveGridPlacement`, `ensureGridPositions`, `readGridMetrics`, `PinchedDragCard`, live GSAP `Flip` neighbor displacement, drop mark GSAP, dan elastic settle bounce — khusus interaksi drag saja.

---

### Task 5: Audit Anti-Slop CTA & Verifikasi Penuh

**Files & Symbols:**
- Modify: `src/components/landing/auth-cta.tsx` (`LandingNavAuth`, `ScallopedCtaBadge`, `LandingCtaAction`)

- [x] **Step 1:** Pastikan setiap tombol/link di `auth-cta.tsx` memiliki `:focus-visible` ring yang jelas dan feedback `:active:scale-[0.97]`.
- [x] **Step 2:** Jalankan `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build`, pastikan semuanya exit code `0`.
