# Debounced Auto-Save & Public SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menghubungkan seluruh perubahan di `useBentoStore` ke Supabase secara otomatis (*Debounced Batch Save* 2,5 detik) dengan indikator status di `BottomDock`, serta menambahkan Dynamic OpenGraph Meta Tags pada `/[username]`.

**Architecture:** Membuat Server Action `syncBentoItems` di `src/app/[username]/actions.ts` yang memverifikasi sesi pemilik (`auth.uid()`), melakukan *upsert* item aktif dan *delete* item yang dihapus dalam satu aksi. Di client, sebuah hook `useBentoAutosave` memantau `isDirty` dan memicu `syncBentoItems` setelah *idle* 2,5 detik.

**Tech Stack:** Next.js Server Actions, `generateMetadata`, Supabase PostgreSQL, Zustand.

**Spec:** [`docs/PRD.md`](../PRD.md) (FR-16, FR-17, FR-18) · [`docs/BLUEPRINT.md`](../BLUEPRINT.md) (Fase 3)

## Global Constraints
- Server Action wajib mengambil `user.id` dari `supabase.auth.getUser()`, tidak pernah mempercayai `user_id` kiriman client.
- `isDirty` hanya di-reset ke `false` setelah Server Action mengembalikan sukses.
- Jika gagal menyimpan, tampilkan status error di dock + toast `sonner` tanpa menghilangkan perubahan lokal user.

## Review Focus
- User mengedit cepat berulang kali (drag → resize → ketik): hanya boleh mengirim **1 request** setelah berhenti 2,5 detik.
- Menghapus kartu di client harus benar-benar menghapus baris tersebut di tabel `bento_items` saat batch save berjalan.
- `generateMetadata` untuk username yang tidak ada tidak boleh crash (kembalikan metadata fallback).

---

### Task 1: Server Action `syncBentoItems` di `src/app/[username]/actions.ts`

**Files:**
- Modify: `src/app/[username]/actions.ts`

**Interfaces:**
- Produces:
  ```ts
  export async function syncBentoItems(
    items: BentoItem[],
    deletedIds: string[],
  ): Promise<{ ok: true } | { ok: false; error: string }>
  ```

- [ ] **Step 1: Tambahkan `deletedIds: string[]` dan `markSaved()` di `useBentoStore` (`src/stores/bento-stores.ts`)**
  - Saat `removeItem(id)` dipanggil, catat `id` ke `deletedIds` agar server tahu baris mana yang harus dihapus.
- [ ] **Step 2: Implementasikan `syncBentoItems` di `src/app/[username]/actions.ts`**
  - Verifikasi `const { data: { user } } = await supabase.auth.getUser()`; tolak jika `!user`.
  - Validasi `col_span` (`1 | 2`), `row_span` (`1 | 2`), dan `type` di server.
  - Jalankan `delete` untuk `deletedIds` (dengan `.eq("user_id", user.id)`) dan `upsert` untuk `items` (paksa `user_id: user.id`).
- [ ] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 4: Commit**
  - Commit message: `feat: add syncBentoItems Server Action for batch persistence`

---

### Task 2: Hook `useBentoAutosave` (Debounce 2,5 Detik) & Indikator di `BottomDock`

**Files:**
- Create: `src/hooks/use-bento-autosave.ts`
- Modify: `src/components/bento/bento-grid.tsx`
- Modify: `src/components/bento/bottom-dock.tsx`

**Interfaces:**
- Produces: `useBentoAutosave(enabled: boolean): "idle" | "dirty" | "saving" | "saved" | "error"`.

- [ ] **Step 1: Buat `useBentoAutosave` dengan timer `2500ms`**
  - Setiap `items` atau `deletedIds` berubah saat `isDirty === true`, reset timer 2,5 detik.
  - Saat timer selesai, panggil `syncBentoItems(items, deletedIds)` lalu panggil `markSaved()` jika sukses.
  - Pasang `beforeunload` warning ringan bila `isDirty === true` (belum sempat tersimpan).
- [ ] **Step 2: Tampilkan status di `BottomDock`**
  - Render badge ringkas: `✓ Tersimpan`, `● Belum disimpan`, `⏳ Menyimpan...`, atau `⚠ Gagal simpan`.
- [ ] **Step 3: Verifikasi TypeScript & Lint**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }`
  - Expected: Exit code 0.
- [ ] **Step 4: Commit**
  - Commit message: `feat: add 2.5s debounced auto-save and dock status indicator`

---

### Task 3: Dynamic OpenGraph Meta Tags di `src/app/[username]/page.tsx`

**Files:**
- Modify: `src/app/[username]/page.tsx`

**Interfaces:**
- Produces: `export async function generateMetadata({ params }): Promise<Metadata>`.

- [ ] **Step 1: Implementasikan `generateMetadata` di `src/app/[username]/page.tsx`**
  - Ambil `profile = await getProfileByUsername(username.toLowerCase())`.
  - Jika `null`, kembalikan `{ title: "Profil tidak ditemukan — Bento" }`.
  - Set `title`, `description` (dari `profile.bio` atau fallback), dan `openGraph.images` (dari `profile.avatar_url` jika ada).
- [ ] **Step 2: Verifikasi TypeScript, Lint & Build**
  - Run: `pnpm exec tsc --noEmit; if ($LASTEXITCODE -eq 0) { pnpm lint }; if ($LASTEXITCODE -eq 0) { pnpm build }`
  - Expected: Exit code 0.
- [ ] **Step 3: Commit**
  - Commit message: `feat: add dynamic OpenGraph metadata for public profile pages`
