# Cubit Landing Page (`/`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun ulang halaman `/` menjadi landing page 4 section (**Hero**, **Fitur + Mini-Playground**, **CTA**, **Footer**) bergaya *Soft Cubit Poster* dengan tipografi display yang kuat, animasi GSAP yang *playful*, dan CTA kontekstual.

**Architecture:** `src/app/page.tsx` tetap menjadi Server Component statis yang hanya menyusun 4 komponen section dan membungkus bagian pembaca sesi Supabase (`LandingNavAuth` & `LandingCtaAction`) di dalam `<Suspense>` agar patuh pada `cacheComponents: true`. Komponen interaktif (`HeroSection`, `FeatureSlabs`, `MiniPlayground`, `CtaSection`) berjalan di client memakai `useGSAP` (`Flip`, `ScrollTrigger`) di dalam `gsap.matchMedia()`.

**Tech Stack:** Next.js 16 App Router (`cacheComponents: true`), React 19, TypeScript, Tailwind CSS v4, `next/font/google` (`Fredoka` + `Figtree`), GSAP (`@gsap/react`, `gsap/Flip`, `gsap/ScrollTrigger`), Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`), Supabase Server Client.

**Spec:** [`docs/superpowers/specs/2026-12-04-landing-page-design.md`](../superpowers/specs/2026-12-04-landing-page-design.md)

## Global Constraints
- Patuhi `cacheComponents: true`: setiap pemanggilan `createClient()` wajib berada di dalam komponen async yang dibungkus `<Suspense>`, dilarang di root `Home` (`src/app/page.tsx`).
- Gunakan palet warna Cubit: kanvas `#FCFCFD`, aksen `#8A2BE2` (hover `#7622C7`), pastel `#F3E8FF`, `#FEF9C3`, `#ECFDF5`, `#EFF6FF`, `#FFF1F2`, teks di atas pastel `#171717`.
- Gunakan ikon hanya dari `@hugeicons/react` dan `@hugeicons/core-free-icons` (dilarang menambah `lucide-react`).
- Semua animasi GSAP wajib memakai `useGSAP` + `gsap.matchMedia()` untuk `(prefers-reduced-motion: no-preference)` dan `contextSafe` untuk handler pointer.
- Pastikan tidak ada horizontal overflow di layar mobile (`< 768px`).

## Review Focus
- `pnpm build` gagal jika `createClient()` dipanggil di luar `<Suspense>` pada `/` (`blocking-prerender`).
- User yang sudah login tetapi `profiles.username` masih `null` harus diarahkan ke `/onboarding`, bukan `/null`.
- Stiker miring di Hero atau badge *scalloped* di CTA tidak boleh menyebabkan horizontal scroll di layar `375px` (`overflow-x-clip` / batas posisi aman).
- Elemen hero/fitur tidak boleh terjebak pada `opacity: 0` ketika `prefers-reduced-motion: reduce` aktif atau saat React 19 StrictMode melakukan remount.
- Klik *color dot* pada kartu catatan di `MiniPlayground` tidak boleh ikut memicu resize kartu (`e.stopPropagation()`), dan klik cepat beruntun tidak boleh merusak `Flip.getState`.

---

### Task 1: Konfigurasi Font Display (`Fredoka`) & Token Tipografi

**Files:**
- Modify: `src/app/layout.tsx:1-33`
- Modify: `src/app/globals.css:7-49`

**Interfaces:**
- Produces: CSS variable `--font-display` pada `<html>` dan token Tailwind `font-display` (`--font-display: var(--font-display)`).

- [x] **Step 1: Import dan konfigurasi `Fredoka` di `src/app/layout.tsx`**
  - Import `Fredoka` dari `next/font/google` dengan opsi `{ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" }`.
  - Tambahkan `fredoka.variable` ke `className` pada tag `<html>` bersama `figtree.variable`, `geistSans.variable`, `geistMono.variable`.
  - Perbarui `metadata`: `title: "Cubit — Bento Portfolio Builder"`, `description: "Susun portofolio bento interaktifmu. Tinggal cubit, geser, dan bagikan lewat satu tautan."`.

- [x] **Step 2: Daftarkan `--font-display` di `src/app/globals.css`**
  - Di dalam blok `@theme inline`, tambahkan `--font-display: var(--font-display);` tepat setelah `--font-heading: var(--font-sans);`.

- [x] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code `0`, tanpa error/warning.

- [x] **Step 4: Commit**
  - `git add src/app/layout.tsx src/app/globals.css`
  - `git commit -m "chore(landing): register Fredoka display font token"`

---

### Task 2: Komponen Auth CTA Kontekstual (`<Suspense>`-Safe)

**Files:**
- Create: `src/components/landing/auth-cta.tsx`

**Interfaces:**
- Consumes: `createClient()` dari `@/lib/supabase/server`, `Button` dari `@/components/ui/button`, ikon `ArrowRight01Icon` & `ArrowUpRight01Icon` dari `@hugeicons/core-free-icons`.
- Produces:
  - `LandingNavAuth()` (Server Component async untuk kanan atas Hero)
  - `LandingNavAuthFallback()` (Skeleton statis berukuran setara agar bebas *layout shift*)
  - `LandingCtaAction()` (Server Component async untuk badge *scalloped* CTA & tautan masuk sekunder)
  - `LandingCtaActionFallback()` (Placeholder statis berukuran setara)

- [x] **Step 1: Tulis helper non-export `resolveLandingAuth()` di `src/components/landing/auth-cta.tsx`**
  - Return type: `Promise<{ status: "guest" } | { status: "onboarding" } | { status: "ready"; username: string }>`.
  - Panggil `const supabase = await createClient()`, lalu `supabase.auth.getUser()`.
  - Jika `!user`, kembalikan `{ status: "guest" }`.
  - Jika ada `user`, query `profiles` (`.select("username").eq("id", user.id).maybeSingle()`); jika `profile?.username` ada kembalikan `{ status: "ready", username: profile.username }`, selain itu kembalikan `{ status: "onboarding" }`.

- [x] **Step 2: Implementasikan `LandingNavAuth` & `LandingNavAuthFallback`**
  - `LandingNavAuth`: jika `guest` → link `Masuk` (`/login`) + pill button `Mulai Gratis` (`/register`, `bg-[#8A2BE2] hover:bg-[#7622C7] text-white`); jika `onboarding` → `Klaim Username` (`/onboarding`); jika `ready` → `Buka Playground` (`/${auth.username}`).
  - `LandingNavAuthFallback`: pill skeleton lembut agar tinggi header tidak melompat saat streaming.

- [x] **Step 3: Implementasikan `ScallopedCtaBadge` (internal) + `LandingCtaAction` & `LandingCtaActionFallback`**
  - `ScallopedCtaBadge`: link berbentuk badge *scalloped* SVG 12-lobe lembut berwarna `#8A2BE2` (hover `#7622C7` + transisi skala/rotasi tipis yang menghormati `motion-reduce:transition-none`) dengan teks tebal putih (`Mulai Gratis` / `Klaim Username` / `Buka Playground`).
  - Jika status `guest`, sertakan tautan teks sekunder *"Sudah punya akun? Masuk"* ke `/login`.
  - `LandingCtaActionFallback`: tombol fallback dengan dimensi yang sama agar tidak terjadi CLS.

- [x] **Step 4: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code `0`.

- [x] **Step 5: Commit**
  - `git add src/components/landing/auth-cta.tsx`
  - `git commit -m "feat(landing): add Suspense-safe contextual auth CTA components"`

---

### Task 3: Hero Section (`Cubit` Wordmark & GSAP Entrance/Pinch)

**Files:**
- Create: `src/components/landing/hero-section.tsx`

**Interfaces:**
- Consumes: `navAuthSlot: React.ReactNode` (diisi `<Suspense><LandingNavAuth /></Suspense>` dari `page.tsx`), `ArrowDown01Icon` & `SparklesIcon` dari `@hugeicons/core-free-icons`.
- Produces: `export function HeroSection({ navAuthSlot }: { navAuthSlot: React.ReactNode })`

- [x] **Step 1: Susun markup `HeroSection` di `src/components/landing/hero-section.tsx`**
  - Slab `rounded-3xl bg-[#F3E8FF] px-5 pt-5 pb-10 sm:px-10 sm:pt-7 sm:pb-14 text-[#171717] relative overflow-hidden`.
  - Top bar ringan di dalam slab: kiri logo wordmark `Cubit` (`font-display text-xl font-bold`), kanan `{navAuthSlot}`.
  - Area tengah:
    - Pill tag atas (`"Portofolio tanpa ngoding"`) dengan ikon `SparklesIcon`.
    - Wordmark utama `<h1>` berisi kata `"Cubit"` yang dirender per karakter (`"C"`, `"u"`, `"b"`, `"i"`, `"t"`) dalam `font-display font-bold tracking-tight text-[clamp(4.25rem,16vw,10.5rem)] leading-[0.95] select-none`, masing-masing karakter memiliki `data-hero-char` dan handler hover/pointer *pinch*.
    - Subheadline singkat (`"Susun portofolio bento-mu. Tinggal cubit, geser, jadi."`).
    - Maksimal 2 stiker pill miring lembut (`data-hero-sticker`) yang posisinya aman di mobile (`"Gratis"` berlatar `#FEF9C3` dan `"1 Link Unik"` berlatar `#FFF1F2`).
    - Tombol bulat kecil `"scroll ↓"` (`type="button"`, ikon `ArrowDown01Icon`) yang menjalankan `document.getElementById("fitur")?.scrollIntoView({ behavior: ... })` (menghormati `prefers-reduced-motion`).

- [x] **Step 2: Implementasikan animasi GSAP (`useGSAP`) di `HeroSection`**
  - Register `useGSAP` secara aman.
  - Gunakan `useGSAP((_ctx, contextSafe) => { ... }, { scope: heroRef })` dengan `gsap.matchMedia()`.
  - Di dalam `(prefers-reduced-motion: no-preference)`:
    - Timeline masuk menggunakan `gsap.from` dengan `clearProps: "opacity,transform"` agar elemen tidak pernah terjebak tersembunyi: huruf `[data-hero-char]` muncul bertahap (`stagger: 0.06`, `ease: "elastic.out(1, 0.55)"`), lalu `[data-hero-sticker]` pop-in bergantian (`ease: "back.out(1.8)"`), diikuti loop float pelan (`y: -5`, `yoyo: true`, `repeat: -1`, `duration: 2.6`).
  - Bungkus callback `handleCharEnter`, `handleCharLeave`, dan `handleCharDown` memakai `contextSafe` untuk efek *pinch* lucu pada huruf saat disentuh kursor.

- [x] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code `0`.

- [x] **Step 4: Commit**
  - `git add src/components/landing/hero-section.tsx`
  - `git commit -m "feat(landing): build HeroSection with Fredoka wordmark and GSAP pinch"`

---

### Task 4: Section Fitur (`FeatureSlabs` & `MiniPlayground`)

**Files:**
- Create: `src/components/landing/feature-slabs.tsx`
- Create: `src/components/landing/mini-playground.tsx`

**Interfaces:**
- Produces in `feature-slabs.tsx`: `export function FeatureSlabs()`
- Produces in `mini-playground.tsx`: `export function MiniPlayground()`
- Consumes in `mini-playground.tsx`: `TEXT_COLOR_PRESETS` dari `@/lib/bento/constants` (hanya 4 preset pertama: `#FFFFFF`, `#F3E8FF`, `#ECFDF5`, `#FEF9C3`), ikon Hugeicons (`GithubIcon`, `InstagramIcon`, `ArrowUpRight01Icon`, `ShuffleIcon`, `ArrowExpand01Icon`, `ArrowShrink01Icon`, `SparklesIcon`).

- [x] **Step 1: Buat `FeatureSlabs` di `src/components/landing/feature-slabs.tsx`**
  - Bungkus dengan `<section id="fitur" ref={sectionRef} className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2">`.
  - **Blok Kiri (`rounded-3xl bg-[#8A2BE2] p-7 sm:p-10 text-white`):**
    - Menampilkan 4 ukuran kartu Cubit (`1×1 Ringkas`, `2×1 Horizontal`, `1×2 Vertikal`, `2×2 Showcase`) dalam daftar bertingkat bergaya poster (`font-display`), disertai tag kecil *"4 ukuran fleksibel"*.
  - **Blok Kanan (`rounded-3xl bg-[#FEF9C3] p-7 sm:p-10 text-[#171717] flex flex-col justify-between gap-6`):**
    - Headline singkat + daftar 3 keunggulan inti (*Drag & Drop bebas*, *Auto-Save 2,5 detik*, *Satu link publik `/namakamu`*).
    - Di bagian bawah: ornamen garis tipis horizontal dengan 1 titik ungu (`#8A2BE2`) yang sedikit memantul saat masuk viewport (penghormatan halus ke blok kuning referensi).
  - **Animasi `ScrollTrigger`:** `gsap.registerPlugin(useGSAP, ScrollTrigger)` di dalam `gsap.matchMedia()` `(prefers-reduced-motion: no-preference)`, trigger pada `[data-feature-slab]` dengan `start: "top 85%"`, `once: true`, `clearProps: "opacity,transform"`.

- [x] **Step 2: Buat `MiniPlayground` di `src/components/landing/mini-playground.tsx`**
  - Definisikan tipe lokal `DemoCardId = "github" | "note" | "instagram" | "status"` dan state array 4 kartu awal (`id`, `colSpan: 1 | 2`, `noteBgHex`).
  - Container: `<section ref={playgroundRef} className="rounded-3xl bg-[#EFF6FF] p-5 sm:p-8 text-[#171717]">`.
  - Header mini-playground: judul `"Coba cubit langsung!"` + instruksi singkat (*"Klik kartu untuk ubah ukuran, atau acak susunannya."*) + tombol **"Acak Susunan"** (`ShuffleIcon`) dengan `rounded-full bg-white border px-3.5 py-1.5 text-xs font-medium`.
  - Grid: `grid grid-cols-2 gap-3 md:grid-cols-3 auto-rows-[116px]` (`grid-flow-dense`) — *Ruling:* memakai `md:grid-cols-3` (total 6 kolom untuk 4 kartu `[2,1,1,2]`) agar susunan awal 100% penuh tanpa sel kosong di mobile maupun desktop.
  - Setiap kartu memiliki `data-demo-card={card.id}` untuk target `Flip.getState(cards)`:
    - **Klik kartu (`handleToggleSize(id)`):** panggil `Flip.getState` pada elemen `[data-demo-card]` sebelum `setCards` mengubah `colSpan` (`1` ↔ `2`), lalu `useGSAP` dengan `dependencies: [cards]` menjalankan `Flip.from(flipStateRef.current, { duration: 0.5, ease: "elastic.out(1, 0.6)", scale: true, nested: true })` di dalam `gsap.matchMedia()`.
    - **Efek *pinch* taktil (`contextSafe`):** saat `onPointerDown` animasikan kartu `scale: 0.96`, lepas ke `1`.
    - **Kartu Catatan (`note`):** menampilkan 4 tombol *color dot* (`#FFFFFF`, `#F3E8FF`, `#ECFDF5`, `#FEF9C3`). Handler klik wajib memanggil `e.stopPropagation()` dan `onPointerDown={(e) => e.stopPropagation()}` agar tidak memicu resize kartu.
    - **Tombol Acak Susunan (`handleShuffle`):** ambil `Flip.getState` lalu acak urutan array `cards` (dipastikan menghasilkan urutan berbeda dari sebelumnya) agar transisi `Flip` terlihat jelas.

- [x] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code `0`.

- [x] **Step 4: Commit**
  - `git add src/components/landing/feature-slabs.tsx src/components/landing/mini-playground.tsx`
  - `git commit -m "feat(landing): add FeatureSlabs and GSAP Flip MiniPlayground"`

---

### Task 5: Section CTA, Footer & Integrasi `src/app/page.tsx`

**Files:**
- Create: `src/components/landing/cta-section.tsx`
- Modify: `src/app/page.tsx:1-26`

**Interfaces:**
- Consumes:
  - `ctaActionSlot: React.ReactNode` di `CtaSection`
  - `LandingNavAuth`, `LandingNavAuthFallback`, `LandingCtaAction`, `LandingCtaActionFallback` dari `@/components/landing/auth-cta`
  - `HeroSection` dari `@/components/landing/hero-section`
  - `FeatureSlabs` dari `@/components/landing/feature-slabs`
  - `MiniPlayground` dari `@/components/landing/mini-playground`
- Produces: `export function CtaSection({ ctaActionSlot }: { ctaActionSlot: React.ReactNode })` dan halaman `/` lengkap di `src/app/page.tsx`.

- [x] **Step 1: Buat `CtaSection` di `src/components/landing/cta-section.tsx`**
  - Layout responsif `grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto] md:items-center`.
  - Kiri: slab `rounded-3xl bg-[#ECFDF5] p-7 sm:p-10 text-[#171717]` berisi headline `font-display text-3xl sm:text-4xl font-bold` (*"Punya link sendiri dalam 1 menit."*) + teks pendukung (*"Klaim username unikmu sekarang, susun kartu sesukamu, dan bagikan ke siapa saja."*).
  - Kanan: area terpusat (`flex items-center justify-center md:px-4`) yang merender `{ctaActionSlot}`.
  - Gunakan `useGSAP` + `ScrollTrigger` ringan (`once: true`, `gsap.matchMedia()`) untuk reveal halus saat scroll ke CTA.

- [x] **Step 2: Susun `src/app/page.tsx` dan Footer minimal**
  - Pastikan `src/app/page.tsx` **tidak** memanggil `createClient()`, `cookies()`, atau `connection()`.
  - Struktur:
    - `<main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 overflow-x-clip px-4 py-4 sm:gap-4 sm:px-6 sm:py-6">`
    - `<HeroSection navAuthSlot={<Suspense fallback={<LandingNavAuthFallback />}><LandingNavAuth /></Suspense>} />`
    - `<FeatureSlabs />`
    - `<MiniPlayground />`
    - `<CtaSection ctaActionSlot={<Suspense fallback={<LandingCtaActionFallback />}><LandingCtaAction /></Suspense>} />`
    - `<footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 pb-4 text-xs text-muted-foreground">` dengan `© 2026 Cubit · Bento Portfolio Builder` dan tautan `Masuk` (`/login`) & `Daftar` (`/register`).

- [x] **Step 3: Verifikasi TypeScript, Lint & Production Build**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm build }`
  - Expected: Semua perintah exit code `0`, `pnpm build` berhasil mem-prerender `/` dengan `<Suspense>` tanpa error `blocking-prerender`.

- [x] **Step 4: Commit**
  - `git add src/components/landing/cta-section.tsx src/app/page.tsx`
  - `git commit -m "feat(landing): assemble Cubit landing page with CTA and footer"`
