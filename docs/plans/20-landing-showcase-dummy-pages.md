# Landing Showcase Dummy Pages Implementation Plan

> **For agentic workers:** Add a live Showcase section on `/` linking to 3 real, accessible dummy profile pages (`/nadiakarya`, `/rakadev`, `/dimaslens`) on `feat/main_page`. Do NOT run `next build` (verify with `tsc --noEmit` and `pnpm lint`).

**Goal:** Menambahkan 1 section baru di `/` yang menampilkan 3 contoh halaman profil jadi milik user dummy (`nadiakarya`, `rakadev`, `dimaslens`) dan benar-benar dapat dibuka melalui rute asli `/[username]`.

**Architecture:** Menyimpan 3 profil dummy lengkap beserta item grid-nya di `src/lib/data/showcase-profiles.ts`, mengintegrasikannya ke DAL (`profile.ts` dan `bento.ts`) sebelum query Supabase, melewati pengecekan sesi pemilik di `src/app/[username]/page.tsx` untuk ID showcase, serta mereservasi username dummy di `src/app/onboarding/actions.ts`. Di `/`, `ShowcaseSection` merender pratinjau visual mini-grid yang bisa diklik langsung ke `/[username]`.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, GSAP (`useGSAP`, `ScrollTrigger`), Hugeicons, `shadcn/ui` (`Avatar`).

---

### Task 1: Data Profil Dummy & Integrasi DAL / Rute `/[username]`

**Files & Symbols:**
- Create: `src/lib/data/showcase-profiles.ts` (`ShowcaseEntry`, `SHOWCASE_ENTRIES`, `isShowcaseProfileId`, `isShowcaseUsername`, `getShowcaseProfileByUsername`, `getShowcaseItemsByUserId`)
- Modify: `src/lib/data/profile.ts` (`getProfileByUsername`)
- Modify: `src/lib/data/bento.ts` (`getBentoItems`)
- Modify: `src/app/[username]/page.tsx` (`ProfilePage`)
- Modify: `src/app/onboarding/actions.ts` (`claimUsername`)

- [x] **Step 1:** Buat `src/lib/data/showcase-profiles.ts` berisi 3 profil dummy (`nadiakarya`, `rakadev`, `dimaslens`) dengan avatar SVG data URI dan susunan grid 4×2 lengkap.
- [x] **Step 2:** Hubungkan `getShowcaseProfileByUsername` di `profile.ts`, `getShowcaseItemsByUserId` di `bento.ts`, `isShowcaseProfileId` di `src/app/[username]/page.tsx`, dan `isShowcaseUsername` di `src/app/onboarding/actions.ts`.

---

### Task 2: Komponen `ShowcaseSection` & Integrasi di `src/app/page.tsx`

**Files & Symbols:**
- Create: `src/components/landing/showcase-section.tsx` (`ShowcaseSection`, `MiniShowcasePreview`)
- Modify: `src/app/page.tsx` (`Home`)

- [x] **Step 1:** Buat `ShowcaseSection` di slab `#FFF1F2` dengan 3 kartu profil yang menampilkan avatar, nama, peran, pratinjau mini-grid 4×2 interaktif hover, bio singkat, dan tautan `/[username]`.
- [x] **Step 2:** Pasang `<ShowcaseSection />` di `src/app/page.tsx` di antara `<MiniPlayground />` dan `<CtaSection />`.

---

### Task 3: Verifikasi & Commit

- [x] **Step 1:** Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint` (tanpa `next build`).
- [x] **Step 2:** Commit perubahan ke branch `feat/main_page`.

---

### Task 4: Tangkapan Layar Halaman Asli

**Files & Symbols:**
- Create: `public/showcase/nadiakarya.png`, `public/showcase/rakadev.png`, `public/showcase/dimaslens.png`
- Modify: `src/lib/data/showcase-profiles.ts` (`screenshotSrc`, baris ke-3 item grid)
- Modify: `src/components/landing/showcase-section.tsx` (`ShowcaseSection` memakai `next/image` alih-alih `MiniShowcasePreview`)

- [x] **Step 1:** Lengkapi ke-3 profil dummy dengan baris ke-3 penuh dan ambil tangkapan layar asli halaman `/nadiakarya`, `/rakadev`, dan `/dimaslens` lewat Playwright.
- [x] **Step 2:** Tampilkan tangkapan layar PNG asli di dalam `ShowcaseSection` dengan rasio `aspect-[16/9]` dan animasi zoom hover halus.
