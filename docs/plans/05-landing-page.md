# Landing Page (`/`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti halaman placeholder `/` dengan Landing Page informasi yang menjelaskan fungsi Bento Portfolio Builder, menampilkan preview visual grid Bento, dan menyediakan CTA kontekstual (Masuk/Daftar atau langsung menuju playground user).

**Architecture:** Menjaga `/` sebagai halaman yang bersih dan cepat. Navbar/CTA membaca status login di dalam `<Suspense>` (agar tetap patuh aturan `cacheComponents: true` Next.js 16) untuk menentukan apakah tombol mengarah ke `/register` atau `/[username]` milik user.

**Tech Stack:** Next.js App Router, Tailwind CSS v4, Hugeicons, Supabase Server Client.

**Spec:** [`docs/PRD.md`](../PRD.md) (FR-01, FR-02) · [`docs/WIREFRAME.md`](../WIREFRAME.md) (Bagian 1) · [`docs/DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)

## Global Constraints
- Patuhi `cacheComponents: true`: akses sesi (`createClient()`) wajib di dalam `<Suspense>`, jangan di root `HomePage`.
- Terapkan karakter visual **Clean · Fluent · Slightly Colorful · Rounded** dengan aksen `#8A2BE2`.
- Gunakan ikon dari `@hugeicons/react` dan `@hugeicons/core-free-icons`.

## Review Focus
- Halaman `/` tidak boleh error saat `pnpm build` karena `cacheComponents` (`blocking-prerender` / uncached data outside Suspense).
- Tampilan mobile (`< 768px`) tidak boleh overflow horizontal pada kartu preview Bento.
- User yang sudah login tapi belum punya `username` harus diarahkan ke `/onboarding`, bukan `/null`.

---

### Task 1: Bangun Komponen Preview Visual & Bagian Informasi di `src/app/page.tsx`

**Files:**
- Create: `src/components/landing/bento-preview.tsx`
- Create: `src/components/landing/auth-cta.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Produces:
  - `BentoPreview` (ilustrasi grid Bento statis dengan gaya `SocialCard`, `TextCard` pastel, `ImageCard` yang `rounded-2xl`).
  - `AuthCta` (Server Component di dalam `<Suspense>` untuk menampilkan tombol *"Masuk / Mulai Gratis"* atau *"Buka Playground-ku"*).

- [ ] **Step 1: Buat `src/components/landing/auth-cta.tsx`**
  - Panggil `createClient()`, cek `supabase.auth.getUser()`.
  - Jika belum login: tampilkan link `/login` (*Masuk*) dan `/register` (*Mulai Gratis*, pill `#8A2BE2`).
  - Jika sudah login: cek `profiles.username`; jika ada arahkan ke `/${profile.username}` (*Buka Playground-ku*), jika belum arahkan ke `/onboarding`.
- [ ] **Step 2: Buat `src/components/landing/bento-preview.tsx`**
  - Buat showcase visual mini grid Bento (kombinasi `1×1` dan `2×1`, warna pastel & ikon brand) yang menggambarkan hasil akhir portofolio.
- [ ] **Step 3: Susun `src/app/page.tsx`**
  - Navbar + Hero 2 kolom (Headline, deskripsi, `<Suspense><AuthCta /></Suspense>`, `<BentoPreview />`) + 3 kartu keunggulan (*Drag & Drop Bebas*, *Auto-Save 2.5s*, *Satu Link Publik*) + Footer.
- [ ] **Step 4: Verifikasi TypeScript, Lint & Build**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm build }`
  - Expected: Exit code 0.
- [ ] **Step 5: Commit**
  - Commit message: `feat: build informational landing page with contextual playground CTA`
