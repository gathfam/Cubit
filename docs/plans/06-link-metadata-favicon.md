# Link Metadata & Favicon Fetching Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membedakan tautan sosial media dengan tautan web biasa (`platform === "custom"`) serta mengambil metadata (`title`, `description`, `favicon_url`) dari web tujuan untuk ditampilkan sebagai ikon dan preview di `SocialCard`.

**Architecture:** Menambahkan field metadata opsional (`site_title`, `site_description`, `favicon_url`) pada `SocialContent` di `src/types/bento.ts` agar kompatibel dengan JSONB yang ada. Membuat Server Action `fetchLinkMetadata` di `src/app/[username]/actions.ts` untuk mengambil HTML situs tujuan di server (menghindari CORS browser) dengan validasi URL/SSRF dan timeout.

**Tech Stack:** Next.js Server Actions, TypeScript, React 19, Hugeicons.

**Spec:** [`docs/PRD.md`](../PRD.md) (FR-13) · [`docs/WIREFRAME.md`](../WIREFRAME.md) (Bagian 4.3)

## Global Constraints
- Hanya izinkan protokol `http:` dan `https:`; tolak `localhost` dan IP privat (anti-SSRF).
- Timeout fetch maksimal 4 detik agar editor tetap responsif.
- Tetap kompatibel dengan data `bento_items` bertipe `social` yang sudah ada.

## Review Focus
- Favicon yang gagal dimuat (`404` / broken image) harus otomatis fallback ke `Link01Icon`.
- Jika website tujuan memblokir bot (`403`/timeout), kembalikan fallback hostname + Google S2 favicon tanpa membuat editor error.
- Mengubah URL dari sosmed ke web biasa (atau sebaliknya) harus memperbarui mode tampilan di `SocialCard` secara instan.

---

### Task 1: Perbarui Kontrak `SocialContent` & Buat `fetchLinkMetadata`

**Files:**
- Modify: `src/types/bento.ts`
- Modify: `src/app/[username]/actions.ts`

**Interfaces:**
- Produces:
  - `SocialContent` dengan `site_title?: string`, `site_description?: string`, `favicon_url?: string`.
  - `fetchLinkMetadata(rawUrl: string): Promise<{ ok: true; data: { url: string; title: string; description: string; faviconUrl: string } } | { ok: false; error: string }>`

- [ ] **Step 1: Tambah field metadata opsional di `src/types/bento.ts`**
- [ ] **Step 2: Implementasikan `fetchLinkMetadata` di `src/app/[username]/actions.ts`**

---

### Task 2: Bedakan Sosmed vs Tautan Web Biasa di `SocialCard`

**Files:**
- Modify: `src/components/bento/cards/social-card.tsx`

- [ ] **Step 1: Pisahkan mode Sosmed vs Tautan Web (`platform === "custom"`) di editor & tampilan 4 ukuran**
- [ ] **Step 2: Panggil `fetchLinkMetadata` saat URL tautan biasa dimasukkan/di-blur, dan tampilkan favicon dengan fallback `Link01Icon`**
- [ ] **Step 3: Verifikasi `pnpm exec tsc --noEmit && pnpm lint`**
