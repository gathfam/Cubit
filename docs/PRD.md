# Product Requirements Document (PRD) — Bento Portfolio Builder

> **Status:** Draft v1.0 (2026-12-02)  
> **Dokumen terkait:** [`BLUEPRINT.md`](./BLUEPRINT.md) · [`WIREFRAME.md`](./WIREFRAME.md) · [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md)

---

## 1. Ringkasan Produk

**Bento Portfolio Builder** adalah web app *playground* untuk membuat halaman portofolio berbasis grid modular (terinspirasi Bento.me) tanpa perlu menulis kode atau mendesain layout dari nol. Pengguna cukup masuk, menyusun elemen dengan *drag-and-drop*, mengatur ukuran kartu (`1×1`, `2×1`, `1×2`, `2×2`), mengisi konten secara langsung (*inline*), lalu membagikan satu URL unik (`/[username]`).

### Visi & Karakter Produk
- **Zero-Friction Playground:** Terasa seperti bermain dan menyusun balok, bukan mengisi formulir panjang.
- **Fluent & Responsif:** Setiap interaksi (geser, ubah ukuran, edit teks) bereaksi instan (**0ms Optimistic UI**) dengan animasi yang halus.
- **Clean, Slightly Colorful & Rounded:** Kanvas bersih dengan sudut membulat lembut, aksen utama `#8A2BE2`, dan sentuhan warna pastel pada kartu.

---

## 2. Target Pengguna (Personas)

| Persona | Kebutuhan Utama | Tujuan di Aplikasi |
| :--- | :--- | :--- |
| **Creator / Job Seeker / Freelancer** *(Pemilik)* | Ingin halaman portofolio & tautan sosial yang rapi, estetik, dan cepat diperbarui tanpa ngoding. | Mendaftar, mengklaim `username`, menyusun grid di playground, lalu membagikan link `/[username]` ke CV/bio. |
| **Recruiter / HR / Klien** *(Pengunjung)* | Ingin melihat profil, tautan penting (GitHub/LinkedIn), dan karya kandidat dalam sekali pandang. | Membuka `/[username]` yang ringan (SSR), cepat dimuat di desktop maupun HP, dan jelas terbaca tanpa gangguan kontrol editor. |

---

## 3. Alur Pengguna Utama (User Flows)

### 3.1. Pengunjung Baru → Pemilik Playground
1. User membuka **Landing Page (`/`)** → membaca informasi fungsi aplikasi, keunggulan, dan melihat preview visual Bento.
2. User klik **"Mulai Gratis"** → diarahkan ke **`/register`** (atau `/login` jika sudah punya akun).
3. Setelah verifikasi/login pertama kali, user diarahkan ke **`/onboarding`** untuk mengklaim **`username` unik**.
4. Berhasil klaim → langsung masuk ke **`/[username]`** dalam **Mode Playground (Editor)**.

### 3.2. Pengalaman di Playground (`/[username]` — Pemilik)
1. **Profil Kiri:** Klik avatar untuk unggah foto atau tempel URL; klik nama atau bio untuk edit *inline* (simpan otomatis saat *blur*).
2. **Bottom Floating Dock (ala Figma):**
   - Klik elemen (`Link`, `Teks`, `Gambar`) untuk langsung menambahkannya ke grid, **atau** *drag* elemen dari dock ke posisi tertentu di grid.
   - Toggle **Desktop / Mobile Preview** untuk mengecek tampilan di dua ukuran layar.
   - Memantau status **Auto-Save** (`Tersimpan`, `Menyimpan...`, `Belum disimpan`).
3. **Manipulasi Kartu di Grid:**
   - **Resize:** Hover kartu → pilih ukuran `1×1`, `2×1`, `1×2`, atau `2×2` (animasi *bouncy pop*).
   - **Reorder:** *Drag-and-drop* kartu untuk mengubah `position_order`.
   - **Edit Inline:** Edit judul/isi/warna langsung di kartu (`TextCard`), tempel URL (`SocialCard`), atau unggah gambar + caption (`ImageCard`).
   - **Hapus:** Klik ikon hapus di toolbar kartu.
4. **Auto-Save:** Sistem menyimpan perubahan secara *batch* ke Supabase setelah user *idle* **2,5 detik**.

### 3.3. Pengunjung Publik (`/[username]` — Non-Pemilik)
1. Membuka `/[username]` → dirender via SSR dengan OpenGraph meta tags yang dinamis.
2. Melihat profil dan seluruh kartu dalam mode *read-only* (tanpa dock, tanpa toolbar kartu, tanpa kontrol edit).
3. Klik pada `SocialCard` langsung membuka tautan tujuan di tab baru.

---

## 4. Kebutuhan Fungsional (Functional Requirements)

### 4.1. Landing Page (`/`)
- **FR-01:** Menampilkan halaman informasi tentang fungsi aplikasi, fitur utama (drag-and-drop, resize, instant share), dan ilustrasi/preview grid Bento.
- **FR-02:** Tombol navigasi kontekstual: menampilkan *"Masuk / Daftar"* bagi tamu, atau *"Buka Playground-ku"* bagi user yang sudah login.

### 4.2. Autentikasi & Onboarding
- **FR-03:** Registrasi dan login menggunakan Supabase Auth (`/register`, `/login`) serta tombol keluar (`Sign Out`).
- **FR-04:** Klaim `username` unik di `/onboarding` dengan deteksi duplikasi (`23505`) dan validasi format URL-friendly.

### 4.3. Profil Header
- **FR-05:** Tampilan publik menampilkan avatar (fallback inisial), nama tampilan (fallback `username`), `@username`, dan bio.
- **FR-06:** Pemilik dapat mengedit `display_name` dan `bio` secara *inline* (simpan saat *blur* / Enter, batal dengan Escape).
- **FR-07:** Pemilik dapat mengganti avatar lewat unggah file ke bucket `avatars` atau tempel URL `https`, dengan pembersihan file lama otomatis.

### 4.4. Playground Grid & Bottom Dock
- **FR-08:** Single-URL `/[username]` otomatis mengaktifkan mode editor di client jika `session.user.id === profile.id`.
- **FR-09:** **Bottom Floating Dock (ala Figma)** menyediakan daftar elemen (`Social`, `Text`, `Image`) yang dapat diklik **atau** di-*drag-and-drop* ke grid.
- **FR-10:** Setiap kartu mendukung 4 ukuran (`1×1`, `2×1`, `1×2`, `2×2`) melalui toolbar melayang saat hover, dengan transisi animasi *pop*.
- **FR-11:** Kartu dapat diurutkan ulang via *drag-and-drop* (`@dnd-kit`), dan dihapus dari grid.
- **FR-12:** **Toggle Desktop vs Mobile Preview** di dock untuk mensimulasikan layout 2-kolom mobile langsung di layar desktop.

### 4.5. Widget MVP
- **FR-13 (`SocialCard`):** Mendukung `github`, `linkedin`, `instagram`, `twitter`, `youtube`, dan `custom`; otomatis menampilkan ikon & warna brand; pemilik dapat mengatur URL, username, dan judul kustom.
- **FR-14 (`TextCard`):** Menampilkan `title`, `body`, dan `bg_color` (pilihan warna pastel); mendukung *inline editing* oleh pemilik.
- **FR-15 (`ImageCard`):** Mengunggah gambar ke Supabase Storage bucket `bento-images` (atau URL), menampilkan gambar rapi (`object-cover`) dengan `caption` dan `alt_text` opsional.

### 4.6. Penyimpanan & Publikasi
- **FR-16:** **Debounced Batch Save** mengirim perubahan posisi, ukuran, konten, penambahan, dan penghapusan kartu ke Supabase setelah user *idle* **2,5 detik**.
- **FR-17:** Indikator status penyimpanan tampil jelas di dock (`Menyimpan...` / `Tersimpan` / `Gagal menyimpan`).
- **FR-18:** Dynamic OpenGraph Meta Tags (`title`, `description`, `image`) pada `/[username]` agar link tampil menarik saat dibagikan.

---

## 5. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **NFR-01 (Responsif Instan):** Perubahan UI lokal (resize, drag, edit teks) terjadi dalam **0ms** via Zustand sebelum sinkronisasi server.
- **NFR-02 (Keamanan):** Otorisasi mutasi data wajib divalidasi di Server Action / RLS Supabase (`auth.uid()`), bukan hanya di UI client.
- **NFR-03 (Aksesibilitas & Motion):** Semua tombol ikon memiliki `aria-label`, toolbar tetap muncul pada `focus-within`, dan animasi GSAP menghormati `prefers-reduced-motion`.
- **NFR-04 (Performa Publik):** Halaman publik `/[username]` tidak membebani pengunjung dengan logika editor berat bila tidak diperlukan.

---

## 6. Batasan Ruang Lingkup (Non-Goals untuk MVP)

Hal-hal berikut **tidak** masuk dalam MVP (Fase 1–3) dan ditunda ke Fase 4 atau sesudahnya:
- Multi-halaman atau custom domain per user (`nama.com`).
- Kolaborasi *real-time* banyak editor pada satu halaman.
- Widget kompleks pihak ketiga (Spotify embed, peta interaktif, GitHub contribution graph) dan analytics kunjungan/klik.
- Pengaturan tema Dark/Light per profil publik.

---

## 7. Indikator Keberhasilan (Success Metrics)

1. **Time-to-First-Card:** Pengguna baru dapat mendaftar, mengklaim username, dan menambahkan kartu pertamanya dalam waktu **< 2 menit**.
2. **Zero Lost Edits:** Perubahan yang dilakukan di playground tersimpan akurat ke Supabase setelah *idle* 2,5 detik dan tetap utuh setelah *refresh*.
3. **Cross-Device Clarity:** Halaman `/[username]` terbaca rapi tanpa overlap atau teks terpotong di layar desktop (4 kolom) maupun mobile (2 kolom).
