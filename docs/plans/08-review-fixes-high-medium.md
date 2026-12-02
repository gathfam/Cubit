# Perbaikan Temuan Review (High & Medium) Implementation Plan

**Goal:** Menutup 3 temuan *High* (SSRF, layout desktop rusak dari view 2 kolom, autosave kehilangan data) dan 4 temuan *Medium* (edit async menimpa data baru, konten tidak divalidasi server, bucket tanpa batas + file yatim, deteksi platform berbasis substring) dari review proyek 2026-12-03.

**Tech Stack:** Next.js 16 Server Actions (runtime nodejs), `node:http`/`node:https`/`node:dns`/`node:net`, Zustand, Supabase.

## Keputusan desain
- **SSRF:** `fetch` diganti `safeFetchHtml` berbasis `node:http(s)` dengan opsi `lookup` kustom. Validasi IP terjadi **pada saat koneksi dibuat** (bukan hanya sebelum), jadi DNS rebinding juga tertutup. Redirect diikuti manual (maks 3) dan tiap hop divalidasi ulang. IP privat diblok lewat `net.BlockList` (IPv4-mapped IPv6 ikut tercocokkan). Action sekarang wajib login.
- **Layout 2 kolom:** ~~drag dimatikan di view 2 kolom~~ → **diganti oleh [plan 09](./09-mobile-layout.md)**: layout mobile terpisah (`mobile_grid_x/mobile_grid_y` di `content`), drag di HP aktif lagi tanpa menyentuh layout desktop.
- **Autosave:** store punya `revision` monoton. `markSaved(rev, sentDeletedIds)` hanya membersihkan `isDirty` kalau tidak ada perubahan sejak snapshot, dan hanya menghapus `deletedIds` yang benar-benar terkirim. `setItems` tidak menimpa store yang masih dirty untuk profil yang sama (mencegah `router.refresh()` dari edit profil menghapus edit kartu yang belum tersimpan).
- **Edit async:** `updateItemContent(id, patch)` sekarang *merge* patch ke konten terbaru di store, bukan mengganti seluruh `content` dengan snapshot props lama.
- **Validasi konten:** `sanitizeBentoItem` (pure, dipakai client & server) — whitelist field per tipe, batas panjang, URL hanya http/https, `bg_color` hex, `grid_x/grid_y` integer dalam batas. Dipakai saat tulis (`syncBentoItems`) dan saat baca (`getBentoItems`, baris rusak dibuang).
- **Storage:** migrasi baru memberi `file_size_limit` 2 MB + `allowed_mime_types` PNG/JPEG/WebP pada kedua bucket, dan batas ukuran `content`. `syncBentoItems` menghapus file `bento-images` yang tidak lagi direferensikan setelah simpan sukses.

## Tasks
- [x] Task 1 — SSRF: `src/lib/server/safe-fetch.ts` + `fetchLinkMetadata` wajib login
- [x] Task 2 — `LAYOUT_COLS` + matikan drag di view 2 kolom
- [x] Task 3 — Autosave berbasis `revision` + `setItems` tidak menimpa store dirty
- [x] Task 4 — `updateItemContent` merge patch; semua kartu kirim patch
- [x] Task 5 — `src/lib/bento/sanitize.ts`; pakai di `syncBentoItems` & `getBentoItems`; render defensif
- [x] Task 6 — Migrasi storage/constraint + pembersihan file yatim `bento-images`
- [x] Task 7 — `detectPlatform` berbasis hostname
- [x] Verifikasi `pnpm exec tsc --noEmit && pnpm lint`

## Catatan perubahan (file & simbol)

| Temuan | File | Simbol / perubahan |
|---|---|---|
| H1 SSRF | `src/lib/server/safe-fetch.ts` (baru) | `safeFetchHtml`, `assertPublicHttpUrl`, `isBlockedAddress`, `BlockedHostError`; `safeLookup` (validasi IP saat connect), redirect manual maks 3, body maks 256 KB, dekompresi gzip/deflate/br |
| H1 SSRF | `src/app/[username]/actions.ts` | `fetchLinkMetadata` wajib login, pakai `normalizeHttpUrl` + `safeFetchHtml`; favicon hanya http/https; `isBlockedHost` dihapus |
| H2 Layout 2 kolom | `src/lib/bento/constants.ts` | `LAYOUT_COLS = 4` |
| H2 Layout 2 kolom | `src/components/bento/bento-grid.tsx` | (versi awal: drag dimatikan di 2 kolom — sudah diganti plan 09) |
| H3 Autosave | `src/stores/bento-stores.ts` | `revision`; `markSaved(savedRevision, sentDeletedIds)`; `setItems` tidak menimpa store dirty untuk profil yang sama |
| H3 Autosave | `src/hooks/use-bento-autosave.ts` | snapshot via `getState()`, `phase` di deps (jadwal ulang setelah simpan), tanpa retry otomatis untuk revisi yang sama setelah gagal |
| M1 Edit async | `src/stores/bento-stores.ts` | `updateItemContent(id, patch)` merge; tipe `BentoContentPatch` |
| M1 Edit async | `cards/social-card.tsx`, `cards/text-card.tsx`, `cards/image-card.tsx` | kirim patch (tanpa `...content`); hasil fetch metadata diabaikan bila URL sudah berubah |
| M2 Validasi | `src/lib/bento/sanitize.ts` (baru) | `sanitizeBentoItem`, `normalizeHttpUrl`, `isUuid`, `CONTENT_LIMITS`, `MAX_ITEMS` |
| M2 Validasi | `src/app/[username]/actions.ts` | `syncBentoItems`: validasi array, maks 100 kartu, UUID, id duplikat, sanitasi konten; tidak lagi `throw` untuk tipe invalid |
| M2 Validasi | `src/lib/data/bento.ts` | `getBentoItems` menyanitasi baris DB, membuang yang rusak |
| M2 Validasi | `cards/social-card.tsx` | `href` dari `normalizeHttpUrl`; fallback `PLATFORM_META.custom`; `maxLength` input dari `CONTENT_LIMITS` |
| M3 Storage | `supabase/migrations/20261203000000_review_hardening.sql` (baru) | bucket `file_size_limit` 2 MB + `allowed_mime_types`; constraint `bento_items_content_is_object`, `bento_items_content_size` (≤16 KB) |
| M3 Storage | `src/app/[username]/actions.ts` | `readStoragePath(url, userId, bucket)` + cek origin Supabase; `removeOrphanedBentoImages` setelah simpan sukses |
| M4 Platform | `cards/social-card.tsx` | `detectPlatform` berbasis hostname (`PLATFORM_DOMAINS`), `getHostname` via `normalizeHttpUrl` |

### Verifikasi
- `pnpm exec tsc --noEmit` dan `pnpm lint` hijau.
- `safeFetchHtml` diuji terhadap server lokal di loopback: `127.0.0.1`, `[::ffff:127.0.0.1]`, `2130706433`, `localhost`, `localhost.` (lolos cek statis, ditahan `safeLookup`), `169.254.169.254`, `[fd00::1]`, URL ber-kredensial → semua `BlockedHostError`. `https://example.com` dan redirect `http://github.com` → `https://` berhasil (konten terkompresi ter-decode).
- `sanitizeBentoItem` diuji: `javascript:` → "", platform asing → `custom`, `grid_x` di luar batas dibuang, field asing dibuang, `bg_color` non-hex dibuang, body dipotong 500, id/tipe invalid → `null`.
- **Belum diuji di browser:** alur drag/autosave/upload end-to-end.

### Sisa risiko / tindak lanjut
- **Migrasi SQL harus dijalankan manual** di SQL Editor.
- File yang diunggah lalu kartunya dihapus/diganti **sebelum** autosave tetap yatim (tidak pernah tercatat di DB) — butuh job pembersihan berkala.
- Dua tab editor yang terbuka bersamaan tetap *last-write-wins*.
- `fetchLinkMetadata` belum punya rate limit per user.
