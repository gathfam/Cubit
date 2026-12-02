# Avatar Radial Popup Actions Implementation Plan

> **For agentic workers:** Execute task-by-task and document all modified files and symbols.

**Goal:** Menghadirkan 3 tombol *popup* animasi kipas (*radial fan*) di sebelah kanan foto profil (`AvatarEditor`) sesuai sketsa pengguna, dengan urutan: **Unggah foto**, **Pakai URL**, dan **Cancel**.

**Architecture:** Menggunakan GSAP (`useGSAP` + `contextSafe`) pada `AvatarEditor` untuk memancarkan 3 tombol pill keluar dari tepi kanan avatar dengan efek `back.out` dan rotasi kipas ringan (`AVATAR_MENU_LAYOUT`), serta menganimasikan kembali masuk saat ditutup, diklik di luar area, atau menekan tombol `Escape`.

**Tech Stack:** GSAP (`@gsap/react`), Hugeicons, React 19, Tailwind CSS v4, TypeScript.

---

### Task 1: Animasi *Radial Fan Popup* pada `AvatarEditor`

**Files & Symbols:**
- Modify: `src/components/profile/avatar-editor.tsx` (`AVATAR_MENU_LAYOUT`, `AvatarEditor`, `closeMenu`)

- [x] **Step 1: Tambahkan directive `"use client"`, import GSAP/`@gsap/react`, Hugeicons (`ImageUploadIcon`, `Link01Icon`, `Cancel01Icon`), dan konstanta geometri kipas `AVATAR_MENU_LAYOUT`.**
- [x] **Step 2: Implementasikan animasi pop-out pada `useGSAP` saat `panel === "menu"` (dan hormati `prefers-reduced-motion`).**
- [x] **Step 3: Implementasikan `closeMenu` dengan animasi pop-in terbalik serta *listener* klik di luar kontainer dan tombol `Escape`.**
- [x] **Step 4: Render kontainer relatif pembungkus tombol avatar dan 3 tombol pill radial menu di sebelah kanan avatar sesuai urutan: Unggah foto, Pakai URL, Cancel.**

---

### Task 2: Verifikasi Tipe & Lint

- [x] **Step 1: Jalankan `pnpm exec tsc --noEmit` dan `pnpm lint`, pastikan exit code `0` tanpa error/warning.**

---

### Task 3: Penyempurnaan Alur URL & Penghapusan Cancel Awal

**Files & Symbols:**
- Modify: `src/components/profile/avatar-editor.tsx` (`AVATAR_MENU_LAYOUT`, `AvatarEditor`, `closeMenu`, `closeUrlToMenu`, `handleCancelUrl`, `confirmDiscardOpen`)

- [x] **Step 1: Hapus tombol Cancel dari radial menu awal (sisakan 2 tombol: Unggah foto dan Pakai URL) serta update `AVATAR_MENU_LAYOUT` menjadi 2 item simetris.**
- [x] **Step 2: Pindahkan form URL ke samping kanan avatar (`urlPanelRef`) dengan tombol simpan (`Tick02Icon`) & tombol Cancel, animasikan masuk/keluar lewat GSAP (`useGSAP` + `closeUrlToMenu`).**
- [x] **Step 3: Kunci tombol avatar saat `panel === "url"` agar tidak bisa diklik.**
- [x] **Step 4: Tambahkan dialog konfirmasi (`confirmDiscardOpen`) ketika Cancel ditekan saat input URL berisi teks, sedangkan jika kosong langsung kembali ke menu 2 tombol.**
- [x] **Step 5: Verifikasi `pnpm exec tsc --noEmit && pnpm lint` selesai dengan exit code `0`.**
