# Design System Tokens Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menerapkan token warna aksen `#8A2BE2`, kanvas bersih, dan preset warna pastel `TextCard` ke dalam `src/app/globals.css` serta konstanta terpusat.

**Architecture:** Memperbarui CSS variables di `:root` dan `.dark` pada `src/app/globals.css` agar `--primary` dan `--ring` menggunakan aksen `#8A2BE2` tanpa merusak token shadcn yang ada, lalu mengekspor daftar preset warna `TextCard` di satu modul konstanta agar konsisten antara renderer dan color picker.

**Tech Stack:** Tailwind CSS v4, CSS Variables (OKLCH / Hex), TypeScript.

**Spec:** [`docs/DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)

## Global Constraints
- Warna aksen utama `#8A2BE2`, hover `#7622C7`, soft tint `rgba(138, 43, 226, 0.10)`.
- Kanvas tetap bersih (`#FCFCFD` / `oklch(0.99 0 0)` di light mode).
- Tidak menambah `lucide-react`; tetap gunakan `@hugeicons/react`.
- Jangan menghapus atau merusak token sidebar/chart shadcn yang sudah ada.

## Review Focus
- Kontras teks putih (`#FFFFFF`) di atas `#8A2BE2` harus tetap terbaca jelas pada tombol `1×1` aktif dan CTA.
- Dark mode (`.dark`) tetap mempertahankan keterbacaan border dan surface kartu.
- Preset warna `TextCard` harus selalu memiliki kontras tinggi dengan teks gelap.

---

### Task 1: Update Theme Tokens di `src/app/globals.css`

**Files:**
- Modify: `src/app/globals.css:51-118`

**Interfaces:**
- Produces: CSS custom properties `--primary`, `--primary-foreground`, `--ring`, `--background` yang selaras dengan `docs/DESIGN-SYSTEM.md`.

- [ ] **Step 1: Perbarui `:root` dan `.dark` di `src/app/globals.css`**
  - Set `--background: #fcfcfd;` (light)
  - Set `--primary: #8a2be2;`, `--primary-foreground: #ffffff;`, `--ring: #8a2be2;`
  - Di `.dark`, gunakan aksen violet yang tetap nyaman di latar gelap (misal `--primary: #a855f7;` atau `#8a2be2`, `--primary-foreground: #ffffff;`).
- [ ] **Step 2: Verifikasi build & lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0, tanpa error CSS/Tailwind.
- [ ] **Step 3: Commit**
  - Commit message: `style: apply #8A2BE2 brand accent and clean surface tokens`

---

### Task 2: Buat Konstanta Preset Warna `TextCard`

**Files:**
- Create: `src/lib/bento/constants.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface TextColorPreset {
    id: string;
    label: string;
    bgHex: string;
  }
  export const TEXT_COLOR_PRESETS: readonly TextColorPreset[];
  ```

- [ ] **Step 1: Tulis `TEXT_COLOR_PRESETS` di `src/lib/bento/constants.ts`**
  - Isi 6 preset persis seperti di `docs/DESIGN-SYSTEM.md`: Default White (`#FFFFFF`), Soft Violet (`#F3E8FF`), Soft Mint (`#ECFDF5`), Warm Butter (`#FEF9C3`), Sky Mist (`#EFF6FF`), Blush Rose (`#FFF1F2`).
- [ ] **Step 2: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 3: Commit**
  - Commit message: `feat: add curated pastel color presets for TextCard`
