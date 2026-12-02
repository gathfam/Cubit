# Pinch Motion & Custom Cursor ("Cubit") Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` or `superpowers:subagent-driven-development` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menghadirkan identitas merek **"Cubit"** lewat efek animasi *pinch* (mencubit/mengangkat kartu dengan respons taktil) serta **custom cursor** interaktif di mode playground.

**Architecture:** Menggunakan GSAP (`useGSAP`) pada `BentoCardWrapper` dan `DragOverlay` untuk memberikan mikro-animasi *pinch* (`scale` turun sesaat saat ditekan lalu membal `elastic.out` saat diangkat/dilepas). Menambahkan komponen `PinchCursor` yang aktif hanya pada perangkat pointer presisi (`pointer: fine`) dan menghormati `prefers-reduced-motion`.

**Tech Stack:** GSAP (`@gsap/react`), React 19, Tailwind CSS v4, TypeScript.

**Spec:** [`docs/DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)

## Global Constraints
- Custom cursor hanya aktif di perangkat mouse/trackpad (`(pointer: fine)`), tidak muncul di perangkat sentuh/HP.
- Wajib menghormati `(prefers-reduced-motion: reduce)` lewat `gsap.matchMedia()`.
- Tidak mengganggu aksesibilitas klik/ketik pada `<input>`, `<textarea>`, dan `<button>`.

## Review Focus
- Custom cursor tidak boleh menghalangi klik (`pointer-events-none` wajib ada).
- Saat mengetik di `TextCard` atau `SocialCard`, cursor harus berubah ke gaya teks/hilang sementara agar tidak menutupi huruf.
- Animasi *pinch* saat kartu ditekan tidak boleh bentrok dengan animasi `Flip` saat resize.

---

### Task 1: Efek Animasi *Pinch* pada Kartu & `DragOverlay`

**Files:**
- Modify: `src/components/bento/bento-card-wrapper.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

- [ ] **Step 1: Tambah efek taktil *pinch* saat pointer menekan kartu (`onPointerDown` → `scale: 0.97`, lepas → membal `scale: 1`)**
  - Gunakan `contextSafe` dari `useGSAP` agar aman dari memory leak.
- [ ] **Step 2: Tambah animasi *pinch-lift* pada `DragOverlay` saat kartu diangkat**
  - Efek skala ringan + sedikit rotasi (`rotate: 1.5deg`) agar terasa benar-benar "dicubit" dan diangkat dari kanvas.
- [ ] **Step 3: Verifikasi `pnpm exec tsc --noEmit && pnpm lint`**

---

### Task 2: Komponen `PinchCursor` (Custom Cursor Playground)

**Files:**
- Create: `src/components/bento/pinch-cursor.tsx`
- Modify: `src/components/bento/bento-grid.tsx`

**Interfaces:**
- Produces: `PinchCursor({ isDragging: boolean, isOwner: boolean })` — melacak posisi pointer dengan `gsap.quickTo` (60fps tanpa re-render React).

- [ ] **Step 1: Buat `PinchCursor` menggunakan `gsap.quickTo(cursorRef.current, "x" | "y", { duration: 0.15, ease: "power3.out" })`**
  - State default di area kanvas: titik/cincin aksen `#8A2BE2` yang halus.
  - State hover kartu: membesar sedikit dengan label/ikon *pinch* halus.
  - State `isDragging`: mengecil/mencubit (`scale: 0.85`) seakan mencubit kartu.
  - State hover `input`/`textarea`: sembunyikan custom cursor agar kursor teks native tetap nyaman.
- [ ] **Step 2: Pasang `PinchCursor` di `BentoGrid` khusus saat `canEdit` (mode playground)**
- [ ] **Step 3: Verifikasi `pnpm exec tsc --noEmit && pnpm lint`**
