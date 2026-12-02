# Design System — Bento Portfolio Builder

> **Karakter Visual:** Clean · Fluent · Slightly Colorful · Rounded  
> **Dokumen terkait:** [`PRD.md`](./PRD.md) · [`WIREFRAME.md`](./WIREFRAME.md) · [`src/app/globals.css`](../src/app/globals.css)

---

## 1. Prinsip Desain

1. **Clean Canvas, Fokus pada Konten:** Latar halaman tetap netral dan lega agar kartu portofolio menjadi pusat perhatian.
2. **Rounded & Ramah:** Sudut membulat besar (`rounded-2xl` untuk kartu, `rounded-full` untuk dok dan tombol pill) menciptakan kesan modern dan nyaman disentuh.
3. **Slightly Colorful:** Warna digunakan secara terukur — 1 warna aksen utama (`#8A2BE2`), warna brand pada `SocialCard`, dan palet pastel lembut pada `TextCard`.
4. **Fluent Motion:** Perubahan ukuran, drag-and-drop, dan kemunculan toolbar terasa hidup namun tetap ringan dan menghormati *reduced motion*.

---

## 2. Palet Warna

### 2.1. Warna Aksen Utama
| Token | Hex | Kegunaan |
| :--- | :--- | :--- |
| **Brand Primary** | `#8A2BE2` | Tombol CTA utama, status ukuran aktif di toolbar kartu, ring fokus, indikator aktif di dock. |
| **Brand Hover** | `#7622C7` | State `:hover` pada tombol CTA utama. |
| **Brand Soft Tint** | `rgba(138, 43, 226, 0.10)` | Latar badge halus, highlight dropzone saat drag-over, state aktif ringan. |
| **Brand Foreground** | `#FFFFFF` | Teks/ikon di atas `#8A2BE2`. |

### 2.2. Warna Netral & Permukaan (Selaras `globals.css`)
| Peran | Light Mode | Dark Mode | Kegunaan |
| :--- | :--- | :--- | :--- |
| **Canvas (`--background`)** | `oklch(0.99 0 0)` / `#FCFCFD` | `oklch(0.145 0 0)` | Latar utama halaman. |
| **Card (`--card`)** | `#FFFFFF` | `oklch(0.205 0 0)` | Permukaan dasar kartu Bento. |
| **Border (`--border`)** | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` | Garis tepi kartu 1px yang halus. |
| **Text Primary** | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` | Judul, display name, isi utama. |
| **Text Muted** | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` | `@username`, bio, subjudul, label sekunder. |
| **Destructive** | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` | Tombol hapus kartu & pesan error. |

### 2.3. Preset Warna Pastel untuk `TextCard`
Dipilih agar "sedikit colorful" tetap bersih dan teks gelap (`oklch(0.145 0 0)`) selalu memiliki kontras tinggi:

| Nama Preset | Hex Latar | Nuansa |
| :--- | :--- | :--- |
| **Default White** | `#FFFFFF` | Netral bersih (default) |
| **Soft Violet** | `#F3E8FF` | Senada dengan aksen `#8A2BE2` |
| **Soft Mint** | `#ECFDF5` | Segar, tenang |
| **Warm Butter** | `#FEF9C3` | Hangat, catatan/highlight |
| **Sky Mist** | `#EFF6FF` | Ringan, informatif |
| **Blush Rose** | `#FFF1F2` | Lembut, personal |

### 2.4. Warna Brand `SocialCard`
Dikelola terpusat di `PLATFORM_META` (`src/components/bento/cards/social-card.tsx`):
- **GitHub:** `bg-zinc-900 text-white` (dark: `bg-zinc-100 text-zinc-900`)
- **LinkedIn:** `bg-[#0A66C2] text-white`
- **Instagram:** `bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white`
- **X / Twitter:** `bg-black text-white`
- **YouTube:** `bg-[#FF0000] text-white`
- **Custom Link:** `bg-muted text-foreground`

---

## 3. Tipografi

Menggunakan font yang sudah terkonfigurasi di `globals.css` (`--font-sans` dan `--font-mono`):

| Level | Kelas Tailwind | Kegunaan |
| :--- | :--- | :--- |
| **Landing Hero** | `text-4xl lg:text-5xl font-bold tracking-tight` | Headline utama di `/`. |
| **Profile Name** | `font-heading text-2xl font-semibold tracking-tight` | `display_name` di `ProfileHeader`. |
| **Card Title** | `text-sm font-semibold` / `text-sm font-medium` | Judul `TextCard` & `SocialCard`. |
| **Body / Bio** | `text-sm leading-relaxed text-muted-foreground` | Bio profil & isi `TextCard`. |
| **Micro / Badge** | `text-xs` / `text-[11px] font-medium` | `@username`, ukuran `1×1`, status auto-save. |

---

## 4. Grid, Spasi & Radius

- **Layout Halaman `/[username]`:** `max-w-7xl mx-auto px-6 py-10`, grid 2 area `lg:grid-cols-[320px_1fr] lg:items-start gap-10`.
- **Grid Bento:**
  - Desktop: `grid-cols-4`, Mobile: `grid-cols-2`.
  - Unit tinggi baris: `auto-rows-30` (`120px` / `7.5rem`).
  - Jarak antar kartu: `gap-3` (`12px`).
- **Skala Radius:**
  - **Kartu Bento:** `rounded-2xl` (`16px`)
  - **Adaptif per Ukuran:** Setiap widget menerima `col_span` dan `row_span` untuk menentukan varian layout (`1×1` minimal/icon-only, `2×1` horizontal, `1×2` vertikal, `2×2` showcase). Padding internal boleh menyesuaikan (`p-3` untuk `1×1` padat/image full-bleed `p-0`, `p-4` hingga `p-5` untuk `2×2`).
  - Ikon brand / preview thumbnail: `rounded-xl` (`12px`)
  - Toolbar melayang kartu: `rounded-lg` (`8px`)
  - Bottom Floating Dock & Pill Button: `rounded-full`

---

## 5. Elevasi, Blur & Ikonografi

- **Kartu di Grid:** Datar dengan `border` 1px tanpa bayangan berat, memberi kesan bersih dan ringan.
- **Elemen Melayang (Bottom Dock & Card Toolbar):** `bg-background/90` (atau `/95`) + `backdrop-blur-md` + `shadow-md` + `border`.
- **Ikonografi:** Wajib menggunakan **`@hugeicons/react`** dan **`@hugeicons/core-free-icons`** sesuai keputusan di `BLUEPRINT.md` (tidak menambah `lucide-react`).

---

## 6. Standar Animasi (Motion)

1. **Resize Kartu (`BentoCardWrapper`):**
   - Menggunakan **GSAP (`useGSAP` + `Flip`)** dengan `duration: 0.55`, `ease: "elastic.out(1, 0.55)"`, `scale: true`.
   - Wajib dibungkus `gsap.matchMedia()` untuk `(prefers-reduced-motion: no-preference)`.
2. **Kemunculan Toolbar Kartu:**
   - `opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150`.
3. **Drag-and-Drop (`@dnd-kit`):**
   - Kartu yang sedang di-drag diberi elevasi `shadow-lg`, sedikit skala (`scale-[1.02]`), dan area target menampilkan outline putus-putus dengan tint `#8A2BE2`.
4. **Hover Kartu Interaktif (`SocialCard`):**
   - Transisi halus `transition-transform duration-150` saat hover.
