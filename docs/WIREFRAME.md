# UI Wireframes — Bento Portfolio Builder

> **Dokumen terkait:** [`PRD.md`](./PRD.md) · [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) · [`BLUEPRINT.md`](./BLUEPRINT.md)

---

## 1. Landing Page (`/`) — Halaman Informasi

Tujuan: Menjelaskan fungsi web app secara ringkas, memperlihatkan contoh visual Bento, dan mengarahkan user masuk ke playground.

### Desktop (`>= 1024px`)
```text
+-------------------------------------------------------------------------+
| [🍱 Bento]                                  [Masuk]  [Mulai Gratis ->]  |
|                            (jika sudah login: [Buka Playground-ku ->])  |
+-------------------------------------------------------------------------+
|                                                                         |
|   Bangun Portofolio Bento-mu           +-----------------------------+  |
|   Tanpa Ngoding, Cukup Geser.          |  [Avatar]  @namakamu        |  |
|                                        |  +--------+ +------------+  |  |
|   Susun link sosial, catatan, dan      |  | GitHub | |  Teks 2x1  |  |  |
|   karya visual dalam grid modular      |  +--------+ +------------+  |  |
|   yang bersih dan responsif.           |  +------------+ +--------+  |  |
|                                        |  | Gambar 2x1 | |  YT    |  |  |
|   ( Mulai Buat — Gratis )              |  +------------+ +--------+  |  |
|                                        +-----------------------------+  |
+-------------------------------------------------------------------------+
|   [✨ Drag & Drop Bebas]   [⚡ Auto-Save 2.5s]   [🔗 Satu Link Publik]  |
+-------------------------------------------------------------------------+
|   © Bento Portfolio Builder                                             |
+-------------------------------------------------------------------------+
```

### Mobile (`< 768px`)
- Navbar ringkas: Logo di kiri, 1 CTA utama di kanan.
- Hero ditumpuk vertikal: Headline + CTA di atas, kartu preview Bento statis di bawah.
- 3 kartu keunggulan ditumpuk 1 kolom.

---

## 2. Autentikasi (`/login`, `/register`) & Onboarding (`/onboarding`)

Layout terpusat (`max-w-sm`) dengan kartu `rounded-2xl` di atas kanvas bersih.

```text
+-------------------------------------------------------+
|                                                       |
|              +-------------------------+              |
|              |  🍱 Klaim username kamu |              |
|              |  Jadi alamat publikmu.  |              |
|              |                         |              |
|              |  bento.app/ [username_] |              |
|              |  (pesan validasi/error) |              |
|              |                         |              |
|              |  [  Lanjut ke Grid -> ] |              |
|              +-------------------------+              |
|                                                       |
+-------------------------------------------------------+
```

---

## 3. Halaman Utama `/[username]` — Public Read-Only vs Playground Mode

### 3.1. Mode Publik (*Read-Only* — Pengunjung / HR)

#### Desktop (`lg:grid-cols-[320px_1fr] lg:items-start`)
```text
+-------------------------------------------------------------------------+
|  +--------------------+   +------------------------------------------+  |
|  |  ( Avatar 80px )   |   |  +--------+  +--------+  +------------+  |  |
|  |                    |   |  | GitHub |  |  Text  |  |  Image     |  |  |
|  |  Nama Tampilan     |   |  |  1x1   |  |  1x1   |  |  2x1       |  |  |
|  |  @username         |   |  +--------+  +--------+  +------------+  |  |
|  |                    |   |  +-------------------+   +------------+  |  |
|  |  Bio singkat user  |   |  |  LinkedIn 2x1     |   |  Text 2x2  |  |  |
|  |  di sini...        |   |  +-------------------+   |            |  |  |
|  |                    |   |                          |            |  |  |
|  +--------------------+   |                          +------------+  |  |
|                           +------------------------------------------+  |
+-------------------------------------------------------------------------+
```
- Kolom kiri rata atas (`lg:items-start`) sehingga tidak bergeser saat ukuran/jumlah kartu berubah.
- Tidak ada Floating Dock maupun tombol edit.

#### Mobile (`< 1024px`)
- Profil header di atas (rata kiri/tengah ringkas).
- Grid Bento **2 kolom** (`grid-cols-2`) di bawahnya; kartu `col_span: 2` otomatis memenuhi lebar penuh.

---

### 3.2. Mode Playground (Pemilik — `isOwner === true`)

```text
+-------------------------------------------------------------------------+
|  +--------------------+   +------------------------------------------+  |
|  |  ( Avatar + Edit ) |   |  +--------+  +--------+  +------------+  |  |
|  |                    |   |  | GitHub |  |  Text  |  |  Image     |  |  |
|  |  [Nama editable]   |   |  |  1x1   |  |  1x1   |  |  2x1       |  |  |
|  |  @username         |   |  +--------+  +--------+  +------------+  |  |
|  |                    |   |     ╭──────────────────────╮             |  |
|  |  [Bio editable]    |   |     │ 1×1  2×1  1×2  2×2 🗑 │ <-- hover   |  |
|  |                    |   |     ╰──────────────────────╯             |  |
|  |  [Keluar]          |   |                                          |  |
|  +--------------------+   +------------------------------------------+  |
+-------------------------------------------------------------------------+
            ╭──────────────────────────────────────────────────╮
            │  ⠿ 🔗 Link │ ⠿ 📝 Teks │ ⠿ 🖼️ Gambar │ 🖥/📱 │ ✓ Saved │
            ╰──────────────────────────────────────────────────╯
                     ^-- Figma-style Bottom Floating Dock
```

### 3.3. Mode Mobile Preview (Toggle dari Bottom Dock)
Saat tombol `🖥/📱` diaktifkan di desktop:
- Area grid dibungkus frame preview selebar **`390px`** di tengah kolom kanan dengan border halus & `grid-cols-2`, sehingga pemilik bisa langsung meninjau susunan mobile tanpa mengecilkan jendela browser.

---

## 4. Anatomi Interaksi Komponen Kunci

### 4.1. Figma-style Bottom Floating Dock
- Posisi: `fixed bottom-5 left-1/2 -translate-x-1/2 z-40`.
- Bentuk: Kapsul penuh (`rounded-full`), latar semi-transparan (`bg-background/90 backdrop-blur-md`), border tipis + bayangan lembut.
- Isi dari kiri ke kanan:
  1. **Widget Palette (Klik atau Drag ke Grid):**
     - `🔗 Link` (`social`)
     - `📝 Teks` (`text`)
     - `🖼️ Gambar` (`image`)
  2. **Separator vertikal**
  3. **Preview Switcher:** Toggle Desktop (`🖥`) / Mobile (`📱`)
  4. **Status Auto-Save:** Pill kecil (`✓ Tersimpan` / `⏳ Menyimpan...` / `● Belum disimpan`)

### 4.2. Toolbar Melayang Kartu (`BentoCardWrapper`)
- Posisi: `-bottom-3 left-1/2 -translate-x-1/2 z-10` di luar kotak `overflow-hidden` agar **tidak terpotong** pada kartu `1×1`.
- Muncul saat `group-hover` atau `focus-within`.
- Berisi: tombol `1×1`, `2×1`, `1×2`, `2×2` (aktif disorot `#8A2BE2` / primary) + tombol hapus (`Delete02Icon`).

### 4.3. Matriks Layout Adaptif per Ukuran (`1×1`, `2×1`, `1×2`, `2×2`)

Setiap widget menyesuaikan **komposisi, kepadatan informasi, dan gaya visualnya** berdasarkan ukuran kartu (`col_span × row_span`), bukan sekadar meregangkan layout yang sama.

#### A. `SocialCard`
| Ukuran | Struktur & Gaya |
| :--- | :--- |
| **`1×1`** | **Minimal / Icon-First:** Ikon brand dominan (`size-12`, `rounded-2xl`) di tengah atau kiri-atas dengan indikator panah link kecil di pojok — tanpa teks panjang agar tidak sempit. |
| **`2×1`** | **Horizontal Bar:** Baris horizontal (`flex-row items-center justify-between`): ikon brand di kiri, judul + `@username` di tengah, tombol pill kecil (`Kunjungi ↗`) di kanan. |
| **`1×2`** | **Vertical Card:** Susunan vertikal lega: ikon brand + nama platform di atas, `@username` di tengah, tombol CTA pill di bawah. |
| **`2×2`** | **Hero Showcase:** Latar dengan *soft tint* warna brand, ikon besar, judul + `@username` + ringkasan URL, dan tombol CTA jelas di bagian bawah. |

#### B. `TextCard`
| Ukuran | Struktur & Gaya |
| :--- | :--- |
| **`1×1`** | **Micro Note / Quote:** Fokus pada judul singkat atau kutipan pendek (maks 2–3 baris), tanpa paragraf panjang. |
| **`2×1`** | **Horizontal Note:** Judul 1 baris + isi ringkas (`line-clamp-2` / `3`) rata kiri. |
| **`1×2`** | **Vertical Column:** Judul di atas + isi lebih panjang (`line-clamp-6`), cocok untuk daftar singkat atau catatan vertikal. |
| **`2×2`** | **Full Note:** Judul lebih besar (`text-base font-semibold`) + ruang tulis lega untuk paragraf penuh. |

#### C. `ImageCard`
| Ukuran | Struktur & Gaya |
| :--- | :--- |
| **`1×1`** | **Clean Thumbnail:** Gambar memenuhi kartu (`object-cover`); caption disembunyikan (atau hanya muncul saat hover) agar visual tetap bersih. |
| **`2×1`** | **Wide Banner:** Gambar landscape dengan pill caption kecil (`backdrop-blur`) di pojok kiri bawah. |
| **`1×2`** | **Portrait Frame:** Gambar vertikal dengan overlay gradient halus di bawah untuk caption. |
| **`2×2`** | **Hero Visual:** Showcase gambar penuh dengan gradient bawah (`from-black/60`) + caption jelas. |

### 4.4. State Kosong & Pengisian Tiap Widget
- **`SocialCard`:**
  - *Terisi:* Ikon brand (`40×40`, `rounded-xl`) di kiri atas, judul & `@username` di kiri bawah.
  - *Edit (Pemilik):* Klik ikon edit / kartu kosong membuka popover ringkas berisi input URL (auto-deteksi platform) + username + judul opsional.
- **`TextCard`:**
  - *Terisi:* Judul tebal + isi catatan dengan pilihan latar pastel lembut.
  - *Edit (Pemilik):* Klik langsung untuk mengetik judul & isi (*inline*), ditambah deretan *color dot* kecil di pojok kartu untuk mengganti warna latar.
- **`ImageCard`:**
  - *Kosong (baru ditambah):* Area dropzone rapi dengan tombol *"Pilih Gambar"* (upload ke bucket `bento-images`) + input caption opsional.
  - *Terisi:* Gambar memenuhi kartu (`object-cover`), caption melayang halus di bawah bila diisi.
