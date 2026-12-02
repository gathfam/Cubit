# Session Log

Catatan kronologis pengerjaan. Berbeda dari `BLUEPRINT.md` yang berisi rencana dan
progress tracker, file ini menyimpan **apa yang dikerjakan, konsep yang dipakai, teori
di baliknya, dan alasan sebuah cara dipilih** — supaya keputusan tidak perlu diturunkan
ulang dari nol di sesi berikutnya.

---

## 2026-10-21 — Fase 1: Foundation, Auth, Profil Read-Only

### Ringkasan

Fase 1 hampir selesai. Yang sudah jalan: setup proyek, skema database + RLS, autentikasi,
klaim username, halaman profil publik dua kolom, dan edit profil inline untuk nama dan bio.
Yang tersisa dari Fase 1 hanya avatar upload.

---

### 1. Pemulihan `package.json`

**Masalah.** `package.json` ter-truncate jadi 0 byte, sehingga semua perintah pnpm gagal
dengan `Unexpected end of JSON input`, termasuk `pnpm help`.

**Cara penanganan.** Direkonstruksi dari `pnpm-lock.yaml`, bukan dari commit terakhir.
Alasannya, lockfile mencatat dependency yang **benar-benar terpasang**, termasuk yang
belum pernah di-commit. Mengambil dari git akan kehilangan dependency baru.

**Pelajaran.** Lockfile adalah sumber kebenaran untuk dependency. Jangan pernah
menghapusnya.

---

### 2. Blueprint masuk ke repo

Dibuat `docs/BLUEPRINT.md` berisi scope, fase, HLD/ERD/LLD, dan progress tracker.
`AGENTS.md` diberi pointer ke file itu supaya sesi berikutnya otomatis tahu ke mana
harus melihat.

**Alasan.** Pengetahuan yang hanya ada di percakapan akan hilang. Yang disimpan di repo
akan terbaca lagi.

---

### 3. Setup Supabase

**Dependency baru:** `@supabase/supabase-js`, `@supabase/ssr`, `zustand`,
`@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.

**File yang dibuat:**

- `supabase/migrations/20261021000000_init_schema.sql`
- `src/lib/supabase/config.ts` — memvalidasi env dan gagal dengan pesan jelas
- `src/lib/supabase/client.ts` — client browser, **sinkron**
- `src/lib/supabase/server.ts` — client server, **asinkron** karena `await cookies()`
- `src/proxy.ts` — refresh sesi dan route guard
- `src/types/{bento,database,auth}.ts`

**Temuan penting #1 — Next.js 16 mengganti nama `middleware` menjadi `proxy`.**
File `middleware.ts` sudah deprecated. Nama fungsinya `proxy`, runtime-nya nodejs dan
tidak bisa dikonfigurasi. Kalau memakai nama lama, tidak akan jalan sesuai harapan.

**Temuan penting #2 — `cacheComponents: true` mengubah banyak hal.** Ini bukan flag
kosmetik. Konsekuensinya dibahas di bagian teori.

**Temuan penting #3 — tabel baru tidak otomatis ter-expose ke Data API.** Perubahan ini
mulai berlaku ketat pada 2026-10-30. `GRANT` eksplisit wajib ditulis, kalau tidak
`anon` mendapat `PGRST205` yang pesannya menyesatkan: "table not found", padahal
tabelnya ada.

---

### 4. Autentikasi

**File:** `src/app/(auth)/actions.ts` (`signIn`, `signUp`, `signOut`),
`src/app/onboarding/actions.ts` (`claimUsername`), halaman `/login`, `/register`,
`/onboarding`, plus form komponen di `src/components/auth/`.

**Keputusan: halaman auth dibuat statis, redirect ditangani `proxy.ts`.**
Alasannya, membaca sesi di dalam page memaksa konten masuk ke `<Suspense>` karena
aturan `cacheComponents`. Dengan memindahkan redirect ke proxy, halaman login dan
register tetap prerender penuh dan tidak menyentuh cookie sama sekali.

**Keputusan: `claimUsername` mendeteksi kode `23505`.**
Itu kode Postgres untuk unique violation. Menangkap kode spesifik jauh lebih baik
daripada mencocokkan teks pesan error, yang bisa berubah.

---

### 5. Temuan keamanan: grant terlalu luas

**Gejala.** `anon` bisa `UPDATE` dan `DELETE` tabel `profiles`, padahal migration hanya
memberi `select`.

**Penyebab.** Proyek Supabase lama otomatis memberi **semua** privilege kepada `anon`
dan `authenticated` untuk setiap tabel baru di `public`. Perintah `GRANT` hanya bisa
menambah, tidak pernah mengurangi. Jadi `grant select` kita menumpuk di atas hak akses
yang sudah lebar.

**Risiko nyata.** `TRUNCATE` tidak dilindungi RLS sama sekali. Kalau `anon` memegangnya,
isi tabel bisa dikosongkan. Jalur REST tidak menyediakan `TRUNCATE`, jadi belum bisa
dipakai lewat publishable key, tapi lubangnya tetap harus ditutup.

**Perbaikan.** `revoke all` pada kedua tabel dari `anon` dan `authenticated`, lalu
`grant` kembali seperlunya. Urutan ini wajib: revoke dulu, baru grant. Kalau dibalik,
grant yang baru ditulis ikut terhapus.

**Verifikasi.** `anon SELECT` tetap `200`. `anon INSERT/UPDATE/DELETE` berubah dari
`204` menjadi `42501 permission denied`. Pesan errornya juga berubah dari
"violates row-level security policy" menjadi "permission denied for table" — itu bukti
bahwa yang berubah adalah lapis grant, bukan lapis policy.

---

### 6. Halaman profil publik `/[username]`

**File:** `src/app/[username]/page.tsx`, `src/components/profile/profile-header.tsx`,
`src/lib/data/profile.ts`.

**Pola DAL.** Semua akses data lewat `src/lib/data/`, bukan tersebar di komponen.
Alasannya, kalau akses data tersebar, audit keamanan jadi mustahil. Dengan satu pintu,
hanya ada satu tempat yang perlu diperiksa.

**Kontrak fungsi:** lempar error untuk kegagalan, kembalikan `null` untuk tidak ketemu.
`null` hanya boleh punya satu arti.

**Masalah yang belum selesai: status 404 terkirim sebagai 200.**
Karena PPR, static shell dikirim lebih dulu sehingga status HTTP sudah terkunci `200`
sebelum lookup profil selesai. `notFound()` tetap menampilkan UI not-found, tapi
statusnya tidak berubah. Sudah dicoba dengan `<Suspense>` dan dengan
`export const instant = false`, dua-duanya tetap `200`. Detailnya ada di
`BLUEPRINT.md` bagian "Utang teknis".

---

### 7. Edit profil inline

**File:** `src/app/[username]/actions.ts`, `src/components/profile/editable-field.tsx`.

**Keputusan: pengecekan pemilik di client, bukan di server.**
Kalau di server, halaman harus membaca cookie dan itu memaksa konten personal masuk
`<Suspense>` karena `cacheComponents`. Dengan pengecekan di client, halaman publik
tetap bersih dan bisa di-cache.

Aman karena ini hanya untuk tampilan. Penjaga sebenarnya ada di Server Action, yang
selalu memakai `user.id` dari sesi, bukan id kiriman client. Prinsipnya: UI bukan
batas keamanan.

**Keputusan: simpan saat kehilangan fokus, tanpa tombol.**
Tombol Simpan/Batal merusak pengalaman "menyatu dengan teks". Jadi perilakunya:
klik untuk edit, klik di luar untuk simpan, Escape untuk batal, Enter untuk simpan
satu baris, Ctrl+Enter untuk bio.

**Keputusan: elemen native, bukan komponen `Input`/`Textarea` shadcn.**
Komponen shadcn punya `text-base md:text-sm` di kelas bawaannya. Menimpanya dengan
`text-2xl` hanya mengalahkan `text-base`; `md:text-sm` tetap menang di layar lebar,
sehingga ukuran berubah-ubah. Elemen native dengan kelas yang sama untuk mode tampil
dan mode edit dijamin identik.

---

## 2026-10-25 — Fase 1: Mulai Avatar, Catatan Perubahan yang Belum Tercatat

### Ringkasan

Sesi ini mencatat perubahan yang sudah ditulis tapi belum sempat di-log: Server Action
avatar di `src/app/[username]/actions.ts`, kerangka
`src/components/profile/avatar-editor.tsx`, dan mode pemilik di `ProfileHeader`. Belum ada
fitur avatar yang bisa dipakai; kerangka ini masih setengah jalan dan action-nya belum
benar.

---

### 1. Mode pemilik di ProfileHeader

**File:** `src/components/profile/profile-header.tsx`

Header sekarang memeriksa sesi di browser dengan `supabase.auth.getSession()`, lalu
membandingkan `session.user.id` dengan `profile.id`. Kalau cocok, nama dan bio diganti
`EditableField`, dan muncul tombol keluar.

**Kenapa di client, bukan server.** Halaman `/[username]` harus tetap bisa dirender untuk
publik. Membaca sesi di server akan memaksa konten masuk `<Suspense>` karena
`cacheComponents`, dan membuat halaman publik bergantung pada cookie. Pemeriksaan di client
membuat halaman publik tetap bersih; penjaga sebenarnya tetap Server Action yang memakai
`user.id` dari sesi.

**Konsekuensi.** Saat hidrasi pertama, `isOwner` masih `false`, jadi tombol edit sempat
tidak ada lalu muncul. Ini dapat diterima untuk sekarang. Kalau mau dihilangkan, status
pemilik bisa dikirim dari server lewat prop, dengan konsekuensi halaman membaca sesi dan
kembali ke masalah `Suspense` di atas.

---

### 2. Kerangka AvatarEditor

**File:** `src/components/profile/avatar-editor.tsx`

Baru berisi tipe props dan fungsi kosong. Tujuannya tetap satu field `avatar_url` dengan
dua pintu masuk: unggah file atau tempel URL.

**Status.** Sudah dipasang di `ProfileHeader` untuk pemilik saja. Pengunjung tetap melihat
`Avatar` read-only.

---

### 3. Server Action avatar

**File:** `src/app/[username]/actions.ts`

Dua fungsi ditambahkan: `readStoragePath` dan `updateAvatarUrl`. Gagasannya:

1. URL publik avatar diubah kembali menjadi path objek di dalam bucket.
2. Path hanya diterima kalau berada di folder milik user (`<user_id>/...`), sejalan dengan
   policy Storage.
3. Setelah `avatar_url` diganti, file lama dihapus supaya tidak menjadi objek yatim.
4. File tidak dihapus kalau path lama sama dengan path baru.

**Kenapa URL harus diurai ulang.** `storage.remove()` menerima path objek
(`<user_id>/file.webp`), bukan URL publik. Database menyimpan URL, jadi URL harus
dikembalikan ke bentuk path sebelum bisa dipakai menghapus.
`decodeURIComponent` dipakai karena nama file bisa mengandung spasi atau karakter
non-ASCII.

**Kenapa folder user diperiksa lagi di kode.** Policy Storage sudah membatasi tulis/hapus
ke folder user, tapi pemeriksaan di kode memberi pesan error yang lebih jelas sebelum
request dikirim, dan tidak menggantungkan keamanan pada satu lapis saja.

**Kenapa file lama dihapus.** Object Storage menagih penyimpanan. Tanpa pembersihan, setiap
ganti avatar meninggalkan file yang tidak dirujuk siapa pun. Perbandingan
`old_path !== new_path` mencegah file terhapus saat user menyimpan URL yang sama.

**Status.** Sudah dipakai `AvatarEditor` dan sudah diperbaiki. Ringkasan perbaikannya ada di
bagian berikut.

---

### Perbaikan setelah review

**Action (`src/app/[username]/actions.ts`).** `.update("avatar_url")` diganti
`.update({ avatar_url: value })`. Hasil select dan hasil update diperiksa terpisah, `data`
null ditolak, dan `updated.length === 0` dikembalikan sebagai error. `readStoragePath`
tidak lagi diekspor dan tidak lagi `async`, sehingga tidak menjadi endpoint Server Action.
URL kosong ditolak. File lama hanya dihapus setelah baris profil benar-benar berubah.

**Komponen (`src/components/profile/avatar-editor.tsx`).** File unggahan baru hanya
dihapus kalau penyimpanan gagal; sebelumnya cleanup di `finally` menghapus file yang baru
saja berhasil dipakai. Indikator `pending` dan pesan error sekarang memakai ternary, bukan
nullish coalescing. Avatar memakai `size-20` dan tombol `ghost`, fallback inisial selalu
dirender, dan `createClient()` dipindah ke dalam `try`.

**Temuan tipe.** `update()` di `@supabase/postgrest-js` 2.118 tidak menolak argumen string;
`.update("avatar_url")` lolos `tsc`. Nilai kolom tetap diperiksa, karena `avatar_url: 123`
ditolak. Ini dibuktikan dengan file uji sementara, bukan dengan membaca signature saja.

---

### Uji manual avatar

Dinyatakan lolos oleh user: tampilan publik tetap read-only, unggah file, tempel URL,
penggantian avatar, dan penolakan file/URL yang tidak valid. Bucket `avatars` terbukti ada
karena unggahan berhasil. `bento-images` belum dipakai, jadi belum terverifikasi.

Fase 1 ditutup. Fase 2 dimulai dari membaca `bento_items` dan merender grid statis.

---

### Konsep yang muncul di sesi ini

**URL publik vs path objek.** URL publik adalah alamat baca lewat CDN
(`/storage/v1/object/public/<bucket>/<path>`). Path objek adalah kunci internal yang dipakai
operasi tulis/hapus. Keduanya tidak bisa ditukar; operasi hapus butuh path.

**Objek yatim.** File di Storage tidak terikat foreign key ke tabel. Mengganti URL di
database tidak otomatis menghapus file lama. Pembersihan harus eksplisit, dan hanya boleh
dilakukan setelah update database berhasil.

**Semua export di file `"use server"` adalah endpoint.** File dengan directive
`"use server"` bukan sekadar penanda. Setiap fungsi async yang diekspor menjadi Server
Action yang bisa dipanggil client. Helper internal harus ditaruh di modul biasa, bukan
diekspor dari file action. Next juga mewajibkan setiap export di file itu berupa fungsi
async, sehingga memindahkan `readStoragePath` ke modul helper adalah prasyarat kalau ingin
menjadikannya fungsi sinkron.

**Signature longgar bisa membuat typecheck hijau.** `update()` menerima generic `Row`
dengan constraint yang, pada versi ini, tidak menolak argumen string. Typecheck tetap
menangkap tipe nilai yang salah, tapi bukan bentuk argumen yang salah. Karena itu
typecheck harus dibaca sebagai alarm, bukan bukti.

---

## Konsep & teori yang dipakai

### GRANT dan RLS adalah dua lapis berbeda

- `GRANT` menjawab: **boleh menyentuh tabel ini atau tidak**
- `RLS policy` menjawab: **dari tabel itu, baris mana yang boleh dipakai**

Tabel bisa ada dan RLS aktif, tapi `anon` tetap dapat `PGRST205` kalau grant-nya tidak
ada. Sebaliknya, grant bisa sangat lebar sementara RLS yang menahan.

### Perilaku penolakan RLS berbeda per operasi

| Operasi | Kalau ditolak |
|---|---|
| INSERT | error eksplisit `42501` |
| SELECT | balik `[]`, bukan error |
| UPDATE / DELETE | sukses `204`, tapi **0 baris** berubah |

Ini penting untuk debugging. Kalau edit profil "berhasil" tapi data tidak berubah,
curigai RLS, bukan kode.

Cara membedakan penyebabnya lewat pesan error:

- `permission denied for table` → grant belum ada
- `new row violates row-level security policy` → grant ada, policy yang menahan
- `204`/`200` tapi 0 baris → grant ada, RLS menyaring tanpa error

### Setiap fungsi `async` mengembalikan Promise

Kesalahan ini terjadi dua kali dalam sesi ini: `createClient()` dan
`getProfileByUsername()`. Keduanya dipakai tanpa `await`, sehingga variabelnya berisi
Promise, bukan hasil. Gejalanya sering tidak kelihatan sampai runtime.

### TypeScript memeriksa bentuk tipe, bukan maksud kode

Dua contoh nyata di sesi ini:

- `data == null` pada sebuah Promise selalu `false`, dan `tsc` tidak protes.
- `requestSubmi()` (kurang huruf `t`) tidak ditangkap `tsc` sama sekali, padahal method
  itu tidak ada.

Kesimpulan: typecheck hijau bukan bukti kode benar. Tetap harus dijalankan.

### `cacheComponents` mengubah model rendering

Dengan flag ini aktif:

- Akses `cookies()`, `headers()`, `params`, `searchParams`, `connection()`, atau data
  yang tidak di-cache **di luar `<Suspense>`** menggagalkan build.
- Cara memperbaiki: bungkus dengan `<Suspense>`, cache dengan `use cache`, atau
  `export const instant = false`.
- Route segment `runtime = 'edge'` dilarang.
- `dynamic = 'force-dynamic'`, `revalidate`, dan `fetchCache` sudah dihapus.

### PPR mengunci status HTTP lebih awal

Karena Next mengirim static shell lebih dulu (`x-nextjs-prerender: 1`,
`x-nextjs-postponed: 1`), status HTTP sudah dikirim sebelum data dinamis selesai.
Akibatnya `notFound()` tidak bisa mengubah status menjadi 404.

Dokumentasi juga menegaskan `instant = false` **tidak memaksa route jadi dinamis**,
jadi route yang bisa diprerender tetap mengirim shell.

### Batas keamanan Server Action

Yang tidak boleh dilanggar:

1. Ambil user dari sesi di server, jangan dari client.
2. Update selalu dengan `.eq("id", user.id)`.
3. Field yang boleh diubah harus berupa daftar putih. Jangan terima nama kolom bebas.
4. Validasi panjang dan isi di server.

Menampilkan atau menyembunyikan tombol tidak ada hubungannya dengan keamanan.

### Policy storage mengikat bentuk kode

Policy memakai `(storage.foldername(name))[1] = auth.uid()::text`, artinya segmen folder
pertama pada path **wajib** sama dengan id user. Jadi path unggahan harus berbentuk
`<user_id>/<nama-file>`. Kalau tidak, unggahan ditolak — bukan karena kode salah, tapi
karena policy memaksa bentuknya begitu.

Selain itu, upsert di Storage butuh `INSERT` + `SELECT` + `UPDATE` sekaligus. Kalau
hanya `INSERT`, unggahan pertama jalan tapi penggantian file gagal diam-diam.

### Client browser vs client server

- `src/lib/supabase/client.ts` — dipakai di browser, **sinkron**, tidak perlu `await`
- `src/lib/supabase/server.ts` — dipakai di server, **asinkron** karena `await cookies()`

---

## Keputusan desain & alasannya

| Keputusan | Alasan |
|---|---|
| Ikon memakai `hugeicons`, bukan Lucide | `components.json` dan komponen shadcn yang sudah ter-generate memakai hugeicons. Mengganti berarti menambah dependency dan mencampur dua gaya ikon. |
| Nama field snake_case | Mengikuti kolom database, sehingga tidak perlu lapisan pemetaan dan tidak ada dua kosakata untuk hal yang sama. |
| `null` hanya berarti "tidak ketemu" | Kalau error juga dikembalikan sebagai `null`, pemanggil tidak bisa membedakan 404 dari kegagalan database. |
| Kesalahan validasi dikembalikan, kegagalan infrastruktur dilempar | Yang wajar jadi nilai, yang tidak wajar jadi exception. Konsisten di seluruh action. |
| Satu URL `/[username]`, bukan dua halaman | Pemisahan publik dan pemilik dilakukan lewat kemampuan komponen, bukan lewat rute. |
| `ProfileHeader` menentukan `isOwner` di client | Halaman publik tidak boleh bergantung pada cookie; keamanan tetap di Server Action. Sejak 2026-10-25 komponen ini membaca sesi, jadi bukan lagi presentasional murni. |
| Edit inline simpan saat blur | Tombol merusak pengalaman menyatu dengan teks. Escape tetap tersedia untuk membatalkan. |
| Avatar nanti diunggah dari browser | Server Action punya batas body 1MB default; mengirim file lewat server boros dan lambat. |
| Avatar disimpan sebagai URL, bukan file | Media offloading: file ke Storage, database hanya menyimpan alamatnya. |
| File avatar lama dihapus setelah URL diganti | Objek lama tidak dirujuk siapa pun dan tetap ditagih sebagai pemakaian Storage. |
| Path folder user diperiksa lagi di kode | Dua lapis: policy Storage tetap penjaga utama, pemeriksaan di kode memberi error lebih awal dan lebih jelas. |

---

## Yang belum selesai

0. ~~BUG: typo `requestSubmi()` di `editable-field.tsx` baris 118.~~ **Sudah diperbaiki
   2026-10-25** — sekarang memakai `requestSubmit()`.
1. **Status 404 halaman `/[username]` masih 200.** Butuh keputusan di Fase 3.
2. ~~Avatar upload dan avatar dari URL.~~ Selesai dan lolos uji manual 2026-10-25.
3. **`theme`: `ProfileTheme` vs `string`.** Ditunda, lihat `BLUEPRINT.md`.
4. **Nama field di dalam `content` JSONB** memakai snake_case demi konsistensi, padahal
   bukan kolom database. Bisa dikembalikan ke camelCase kalau diinginkan.
5. **Landing page `/` masih placeholder**, belum ada navigasi dan tombol logout di sana.

---

## Pelajaran yang paling mahal di sesi ini

1. **Lockfile adalah aset.** Kehilangan `package.json` bukan masalah selama lockfile ada.
2. **`GRANT` tidak mengurangi apa pun.** Selalu `revoke` dulu, baru `grant`.
3. **`async` selalu berarti Promise.** Await, atau kamu memegang Promise, bukan data.
4. **Typecheck tidak mendeteksi kesalahan logika.** Jalankan kodenya.
5. **Pesan error menentukan arah debugging.** Membaca kode error lebih cepat daripada
   menebak sambil mengubah kode.
6. **Batasan framework bukan gangguan, tapi informasi.** `cacheComponents` memaksa
   memikirkan mana yang statis dan mana yang dinamis, dan itu memang pertanyaan yang
   seharusnya dijawab.

---

## 2026-11-26 — Fase 2: Bento Grid, Wrapper, Animasi GSAP & `SocialCard`

### Ringkasan

Memulai implementasi **Fase 2 (Bento Grid Engine)** dengan pemisahan Server Component
(`/[username]/page.tsx`) dan Client Component (`BentoGrid`), state management Zustand
(`useBentoStore`), komponen pembungkus `BentoCardWrapper` lengkap dengan animasi resize
GSAP, serta widget pertama (`SocialCard`). Semua perubahan masih di *local state* browser
(`isDirty: true`) — penyimpanan batch ke Supabase masuk Fase 3.

---

### 1. Perbaikan bug prerender `Date.now()` pada `cacheComponents`

**Masalah.** Saat mengakses `/onboarding` dan `/[username]`, Next.js melempar error
`blocking-prerender-current-time` (`Next.js encountered the unstable value Date.now()
while prerendering`) karena `SupabaseAuthClient.__loadSession()` memanggil `Date.now()`
secara internal saat `createClient()` dijalankan.

**Perbaikan.** Menambahkan `await connection()` (dari `next/server`) di baris pertama
`createClient()` pada `src/lib/supabase/server.ts` sebelum `await cookies()`. Satu titik
ini menandai semua Server Component & DAL yang memakai server Supabase client sebagai
*request-time* sehingga aman dari error prerender.

---

### 2. Pemisahan Server vs Client & Zustand Store

**File:**
- `src/stores/bento-stores.ts` — `useBentoStore` (`items`, `isDirty`, `syncedProfileId`,
  `setItems`, `resizeItem`, `removeItem`)
- `src/components/bento/bento-grid.tsx` — `BentoGrid`
- `src/app/[username]/page.tsx` — mengirim `initialItems` dan `profileId` ke `BentoGrid`,
  serta mengubah alignment grid menjadi `lg:items-start` agar posisi `ProfileHeader` tidak
  bergeser saat ukuran kartu berubah.

**Konsep sinkronisasi SSR → Zustand (`syncedProfileId`).**
Menyimpan `syncedProfileId` di store (bukan `useState` `hasSynced` di komponen) menghindari
error ESLint React 19 `react-hooks/set-state-in-effect`, mencegah kedip kosong saat SSR,
dan memastikan data profil lama tidak terbawa saat berpindah antar `/[username]`.

---

### 3. `BentoCardWrapper` & Animasi Pop GSAP (`useGSAP` + `Flip`)

**Dependency baru:** `gsap` (`3.15.1`), `@gsap/react` (`2.1.2`).

**File:** `src/components/bento/bento-card-wrapper.tsx`

- Memisahkan `group relative` (pembungkus luar) dari kotak kartu (`overflow-hidden
  rounded-2xl border bg-card p-4`) agar toolbar melayang di tengah-bawah
  (`-bottom-3 left-1/2 -translate-x-1/2`) tidak terpotong di kartu `1×1` dan tidak
  menimpa konten.
- Toolbar hanya tampil untuk pemilik (`isOwner`), berisi opsi ukuran (`1×1`, `2×1`,
  `1×2`, `2×2`) dan tombol hapus (ikon `Delete02Icon` dari `@hugeicons/core-free-icons`).
- **Animasi resize:** `Flip.getState(cardRef.current)` dipanggil tepat sebelum
  `resizeItem`, lalu `useGSAP` (dengan `scope: cardRef` dan `dependencies: [item.col_span,
  item.row_span]`) menjalankan `Flip.from(..., { duration: 0.55, ease: "elastic.out(1, 0.55)",
  scale: true })` di dalam `gsap.matchMedia()` (`prefers-reduced-motion: no-preference`).

---

### 4. Widget Pertama: `SocialCard`

**File:** `src/components/bento/cards/social-card.tsx`

- Memakai *lookup table* `Record<SocialPlatform, ...>` (`PLATFORM_META`) untuk memetakan
  6 platform (`github`, `linkedin`, `instagram`, `twitter`, `youtube`, `custom`) ke ikon
  Hugeicons dan warna brand masing-masing tanpa percabangan `if/else` berulang.
- Terpasang di `BentoGrid` lewat `renderCardContent(item)`.

---

### Validasi

- `pnpm exec tsc --noEmit` dan `pnpm lint` hijau (0 error).

---

## 2026-12-03 — Fase 2 & 3 Selesai + Polish Interaksi, Avatar, Gambar & `TextCard`

### Ringkasan Sesi

| Fitur / Topik | Perubahan & File Terkait | Konsep / Alasan |
|---|---|---|
| 2D Grid Engine, Drag-and-Drop & Animasi Pinch | `src/lib/bento/grid-engine.ts`, `src/stores/bento-stores.ts`, `src/components/bento/bento-grid.tsx` | Penempatan 2D berbasis koordinat fisik (`grid_x`, `grid_y`) dengan *physical snapping* (`findBestPhysicalPlacement`, `resolveGridPlacement`), animasi GSAP `Flip`, serta `PinchedDragCard` di `<DragOverlay>` agar kartu terangkat mengikuti kursor tanpa meregang. |
| Metrik Grid Dinamis Lintas Browser | `src/components/bento/bento-grid.tsx` (`readGridMetrics`, `PinchedDragCard`) | Mengganti konstanta piksel hardcoded `120px`/`12px` dengan pembacaan metrik CSS Grid aktual via `getComputedStyle`, menghapus clamp ke atas `Math.max`, dan menurunkan skala *settled* pinch ke `1.02` agar ukuran overlay dan *drop mark* akurat di berbagai browser/zoom/skala font. |
| Animasi *Bubble-Pop* Hapus Kartu | `src/components/bento/bento-card-wrapper.tsx` (`POP_PARTICLES`, `handleDelete`), `docs/plans/08-card-delete-pop-and-dock-drag-polish.md` | Timeline GSAP (`useGSAP`) dengan pembengkakan bodi kartu, *shockwave ring* (`[data-pop-ring]`), dan 10 droplet radial (`[data-pop-particle]`) sebelum `removeItem` dipanggil di `onComplete`, tetap menghormati `prefers-reduced-motion`. |
| `BottomDock` Cancel Khusus Palet | `src/components/bento/bottom-dock.tsx` (`isPaletteDragging`), `src/components/bento/bento-grid.tsx` | Mengubah prop `isDragging` → `isPaletteDragging` dan menonaktifkan `useDroppable` (`disabled: !isPaletteDragging`) agar aksi cancel merah di dock hanya aktif saat menarik item baru dari palet, tidak mengganggu drag kartu *existing*. |
| Radial Popup & Transisi URL `AvatarEditor` | `src/components/profile/avatar-editor.tsx` (`AVATAR_MENU_LAYOUT`, `closeMenu`, `closeUrlToMenu`, `confirmDiscardOpen`), `docs/plans/09-avatar-radial-popup-actions.md` | 2 tombol kipas radial (**Unggah foto**, **Pakai URL**) di sebelah kanan avatar dengan GSAP; saat **Pakai URL** diklik, tombol lama tertarik masuk dan field URL + tombol **Cancel** muncul di slot kanan yang sama (nol *layout shift*), tombol avatar dikunci saat mode URL, serta dialog konfirmasi *discard* hanya muncul jika input URL terisi. |
| Perluasan Format Unggah Gambar | `src/lib/bento/image-upload.ts` (`resolveImageUploadMeta`), `src/components/profile/avatar-editor.tsx`, `src/components/bento/cards/image-card.tsx`, `docs/plans/10-image-formats-and-adaptive-text-card.md` | Mendukung `PNG, JPG, JPEG, JFIF, WebP, GIF, AVIF` lewat pemeriksaan MIME dan *fallback* ekstensi nama file ketika browser tidak mengirim `file.type`, serta menyertakan `contentType` eksplisit saat unggah ke Supabase Storage. |
| Tipografi Adaptif, *Alignment* & *Floating Toolbar* `TextCard` | `src/types/bento.ts` (`TextAlign`), `src/components/bento/cards/text-card.tsx` (`SIZE_TYPOGRAPHY`, `getTitleOnlyClass`, `ALIGN_OPTIONS`), `src/components/bento/bento-card-wrapper.tsx`, `src/components/bento/cards/image-card.tsx`, `src/components/bento/cards/social-card.tsx`, `docs/plans/10-image-formats-and-adaptive-text-card.md`, `docs/plans/11-text-card-alignment.md` | Ukuran font adaptif sesuai kartu (`1×1`–`2×2`) dengan judul ekstra besar & tebal otomatis saat *title-only*, kontrol rata kiri/tengah/kanan (`text_align`) tersimpan ke JSONB, serta pemindahan `overflow-hidden` ke permukaan tiap kartu agar toolbar warna + *alignment* dapat mengambang rapi di tepi atas kartu tanpa terpotong border. |
| Auto-Save, Preview Mode & SEO | `src/hooks/use-bento-autosave.ts`, `src/app/[username]/actions.ts` (`syncBentoItems`), `src/app/[username]/page.tsx` (`generateMetadata`), `src/components/bento/bottom-dock.tsx` | *Debounced batch save* (`useBentoAutosave`), toggle preview Desktop/Mobile & View Mode di `BottomDock`, serta *dynamic OpenGraph metadata* di profil publik `/[username]`. |

### Validasi

- `pnpm exec tsc --noEmit` dan `pnpm lint` hijau (exit code `0`, 0 error, 0 warning).
