# Landing Hero Solid Collision & Padded Bounds Plan

> **For agentic workers:** Upgrade `HeroSection` collision physics to zero-overlap rigid-body separation with impact recoil and explicit padded Hero bounds on `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Memastikan kartu di `HeroSection` tidak pernah overlap saat bertabrakan (termasuk saat terdesak ke tepi atau menabrak tumpukan kartu), memberikan efek benturan taktil, serta membatasi area gerak kartu dengan padding `4px` dari tepi kotak ungu (kiri/kanan/bawah) dan ruang aman lebih besar di atas agar tidak menyentuh logo maupun tombol autentikasi.

**Architecture:** Menggunakan elemen batas eksplisit `boundsRef` (`inset-x-1 bottom-1 top-16 sm:top-[4.5rem]`) sebagai `bounds` GSAP `Draggable` dan solver `clampCardToBounds`, dipadukan dengan `resolveAllCollisions()` 6-pass yang dipanggil sinkron di `onDrag` / `onThrowUpdate` / `onRelease` maupun di loop `gsap.ticker`, lengkap dengan transfer momentum elastis (`RESTITUTION = 0.72`) dan pantulan balik pada kartu aktif bila kartu pasif mentok dinding.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`, `Draggable`, `InertiaPlugin`, `gsap.ticker`), Hugeicons.

---

### Task 1: Hard Non-Overlapping Collision, Impact Recoil & Padded Bounds

**Files & Symbols:**
- Modify: `src/components/landing/hero-section.tsx` (`HeroSection`, `clampCardToBounds`, `moveCardBy`, `triggerImpactEffect`, `resolveAllCollisions`)

- [x] **Step 1:** Tambahkan `boundsRef` dengan kelas `inset-x-1 bottom-1 top-16 sm:top-[4.5rem]` di dalam `<section>` Hero dan hubungkan ke `Draggable.create` (`edgeResistance: 1`) serta `clampCardToBounds`.
- [x] **Step 2:** Implementasikan solver 6-pass `resolveAllCollisions()` dengan `moveCardBy`: saat kartu aktif mendorong kartu pasif hingga mentok dinding (`leftover > 0.25`), kartu aktif ikut tertahan mundur agar nol overlap, ditambah defleksi tegak lurus halus dan transfer kecepatan elastis.
- [x] **Step 3:** Jalankan `resolveAllCollisions()` secara sinkron di `onDrag`, `onThrowUpdate`, `onRelease`, serta di loop `gsap.ticker`, dan perkuat efek benturan (`triggerImpactEffect`) berupa squash-and-stretch + kilau ring ungu singkat pada kartu yang bertabrakan.

---

### Task 2: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.
