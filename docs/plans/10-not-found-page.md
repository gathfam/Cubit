# Halaman 404 ("Kotak yang Hilang") Implementation Plan

**Goal:** Halaman 404 yang on-brand untuk Cubit: angka "404" tersusun dari kotak-kotak bento, satu kotak dari angka **0** hilang dan bisa di-*drag* (atau diklik) kembali ke tempatnya.

**Tech Stack:** Next.js 16 `app/not-found.tsx` (Server Component), GSAP 3.15 + `Draggable` (di-*dynamic import*), Tailwind v4, `@hugeicons/react`.

## Batasan penting (dari docs Next.js `not-found.md`)
- Root `app/not-found.tsx` menangani **semua URL yang tidak cocok** dan semua pemanggilan `notFound()` (termasuk username yang belum diklaim di `/[username]`).
- *"Next.js sends each not-found.js file with every route under its segment … and loads the Client Components it imports"* → untuk root not-found berarti **setiap halaman**. Karena itu:
  - `not-found.tsx` tetap Server Component (markup statis, teks, tombol).
  - Island client kecil; **GSAP + Draggable di-`import()` di dalam `useEffect`**, jadi bundle GSAP hanya diunduh saat halaman 404 benar-benar tampil.
- `not-found` tidak menerima props/params → path yang diminta dibaca di client (`useSyncExternalStore` + `window.location.pathname`).

## Desain
- **Art (`NotFoundArt`)**: grid 11×5 kotak (3 digit × 3 kolom + 2 kolom jeda). Angka 4 = kotak pastel (preset `TextCard`), angka 0 = kotak brand `#8A2BE2`. Kotak bawah-tengah angka 0 = slot putus-putus (gaya "Taruh di sini" grid editor).
- **Animasi** (semua menghormati `prefers-reduced-motion`):
  1. Kotak jatuh masuk acak dengan `elastic.out` + stagger `from: "random"`.
  2. Slot muncul (`back.out`) lalu berdenyut pelan sebagai petunjuk.
  3. Kotak lepas jatuh & memantul (`bounce.out`), lalu melayang (yoyo).
  4. *Pinch magnet*: kotak di dekat kursor mengecil (`quickTo` scale) — hanya `pointer: fine`.
  5. Drag kotak lepas (Draggable): ditekan = terangkat (scale 1.12); dilepas dekat slot = *snap* elastis; jauh = kembali ke posisi asal.
  6. Klik / Enter / Space pada kotak lepas = auto-snap (aksesibel tanpa drag).
  7. Selesai: seluruh art "dicubit" (scale 0.94 → elastic 1) + gelombang kiri→kanan; pesan `aria-live` berubah.
- **Teks**: badge "Error 404", judul, deskripsi, chip path, petunjuk klaim username bila path berbentuk username yang valid, tombol "Kembali ke beranda" & "Buat bento kamu".
- Tanpa JS: art tetap terlihat (`<noscript>` override `opacity-0`).

## Tasks
- [x] `src/app/not-found.tsx` (Server Component + `metadata`)
- [x] `src/components/not-found/not-found-art.tsx` (client, GSAP dynamic import)
- [x] `src/components/not-found/missing-path-hint.tsx` (client, path + petunjuk klaim username)
- [x] Verifikasi `tsc` + `lint` + cek di browser

## Catatan perubahan (file & simbol)

| File | Simbol / perubahan |
|---|---|
| `src/app/not-found.tsx` (baru) | `NotFound` (Server Component), `metadata`; `<noscript>` override art; latar titik bermask radial; tombol "Kembali ke beranda" & "Buat bento kamu" |
| `src/components/not-found/not-found-art.tsx` (baru) | `NotFoundArt` (client); `buildCells`/`CELLS` (pixel font 3×5, deterministik); `setupAnimation` (GSAP + Draggable via `import()` dalam `useEffect`, `gsap.context` + `ctx.add` untuk handler); atribut `data-nf-*` (bukan `data-slot` — bentrok dengan shadcn `Button`) |
| `src/components/not-found/missing-path-hint.tsx` (baru) | `MissingPathHint` (client); path via `useSyncExternalStore` (server snapshot `null`); petunjuk klaim bila path = username valid & bukan rute cadangan |

### Verifikasi (browser, dev server)
- `GET /some/missing-page` dan `GET /budi_dev` → status **404**, judul sesuai, tanpa warning konsol.
- Entrance selesai ± 2,5 dtk; drag jauh lalu lepas → kotak kembali ke posisi asal; drag ke slot → *snap* tepat (selisih 0 px setelah memperhitungkan denyut slot), tombol jadi `disabled`, pesan `aria-live` berubah.
- Keyboard: fokus kotak + Enter → snap. `prefers-reduced-motion: reduce` → art langsung tampil, snap instan.
- Viewport 390 px: tata letak muat, petunjuk "@budi_dev belum dipakai siapa pun" tampil.
- `pnpm exec tsc --noEmit` dan `pnpm lint` hijau.

### Perbaikan selama verifikasi
- `quickTo(el, "scale")` memicu ratusan warning GSAP (`scale` = shorthand) → dipecah jadi `scaleX` + `scaleY`.
- Gelombang perayaan memakai `y: -10` absolut sehingga kotak yang sudah di-snap bergeser ±43 px → diganti relatif `"-=10"`.
- Pastel preset terlalu pucat untuk membentuk angka → naik satu tingkat (Tailwind 200).
