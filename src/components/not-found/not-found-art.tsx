"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type Gsap = typeof import("gsap").gsap;
type DraggableClass = typeof import("gsap/Draggable").Draggable;

/** Pixel font 3×5 untuk "4" dan "0". */
const DIGITS = {
  "4": ["101", "101", "111", "001", "001"],
  "0": ["111", "101", "101", "101", "111"],
} as const;
const WORD = ["4", "0", "4"] as const;
/** Kotak yang "jatuh": bawah-tengah angka 0. */
const MISSING = { digit: 1, row: 4, col: 1 };
/**
 * Satu tingkat lebih pekat dari preset pastel TextCard (docs/DESIGN-SYSTEM.md
 * §2.3): versi aslinya terlalu pucat untuk membentuk angka yang terbaca.
 */
const PASTELS = ["#E9D5FF", "#A7F3D0", "#FDE68A", "#BFDBFE", "#FECDD3"];

interface Cell {
  key: string;
  col: number;
  row: number;
  kind: "tile" | "slot";
  accent: boolean;
  color?: string;
}

function buildCells(): Cell[] {
  const cells: Cell[] = [];
  let pastel = 0;
  WORD.forEach((digit, di) => {
    const offset = di * 4; // 3 kolom digit + 1 kolom jeda
    DIGITS[digit].forEach((line, row) => {
      [...line].forEach((bit, col) => {
        if (bit !== "1") return;
        const isMissing =
          di === MISSING.digit && row === MISSING.row && col === MISSING.col;
        const accent = digit === "0";
        cells.push({
          key: `${di}-${row}-${col}`,
          col: offset + col,
          row,
          kind: isMissing ? "slot" : "tile",
          accent,
          color: accent ? undefined : PASTELS[pastel++ % PASTELS.length],
        });
      });
    });
  });
  return cells;
}

// Deterministik → markup server & client identik (tanpa hydration mismatch).
const CELLS = buildCells();
const COLS = WORD.length * 4 - 1;
const ROWS = 5;

const rootStyle = {
  "--tile": "clamp(18px, 6.4vw, 34px)",
  "--gap": "calc(var(--tile) * 0.22)",
  "--step": "calc(var(--tile) + var(--gap))",
  paddingBottom: "calc(var(--tile) * 1.9)",
} as CSSProperties;

const gridStyle: CSSProperties = {
  gridTemplateColumns: `repeat(${COLS}, var(--tile))`,
  gridTemplateRows: `repeat(${ROWS}, var(--tile))`,
  gap: "var(--gap)",
};

/** Posisi awal kotak lepas: sedikit di kanan-bawah slot, seolah baru jatuh. */
const looseStyle: CSSProperties = {
  left: "calc(var(--step) * 6.7)",
  top: "calc(var(--step) * 5.25)",
  width: "var(--tile)",
  height: "var(--tile)",
};

export function NotFoundArt() {
  const rootRef = useRef<HTMLDivElement>(null);
  const draggedRef = useRef(false);
  const snapRef = useRef<(() => void) | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let teardown: (() => void) | undefined;

    // Dynamic import: root not-found ikut terkirim di setiap halaman, jadi
    // GSAP baru diunduh ketika halaman 404 benar-benar tampil.
    Promise.all([import("gsap"), import("gsap/Draggable")])
      .then(([{ gsap }, { Draggable }]) => {
        if (cancelled) return;
        gsap.registerPlugin(Draggable);
        teardown = setupAnimation(gsap, Draggable, root, {
          draggedRef,
          snapRef,
          onDone: () => {
            if (!cancelled) setDone(true);
          },
        });
      })
      .catch(() => {
        // Gagal memuat GSAP: tampilkan art statis saja.
        root.style.opacity = "1";
      });

    return () => {
      cancelled = true;
      snapRef.current = null;
      teardown?.();
    };
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={rootRef}
        data-nf-art
        style={rootStyle}
        className="relative opacity-0 select-none"
      >
        <div aria-hidden="true" data-nf-grid className="grid" style={gridStyle}>
          {CELLS.map((cell) =>
            cell.kind === "slot" ? (
              <span
                key={cell.key}
                data-nf-slot
                style={{ gridColumn: cell.col + 1, gridRow: cell.row + 1 }}
                className="rounded-[28%] border-2 border-dashed border-primary/60 bg-primary/10"
              />
            ) : (
              <span
                key={cell.key}
                data-nf-tile
                style={{
                  gridColumn: cell.col + 1,
                  gridRow: cell.row + 1,
                  backgroundColor: cell.color,
                }}
                className={cn(
                  "rounded-[28%] border shadow-xs",
                  cell.accent
                    ? "border-primary/30 bg-primary"
                    : "border-black/5",
                )}
              />
            ),
          )}
        </div>

        <button
          type="button"
          data-nf-loose
          style={looseStyle}
          disabled={done}
          tabIndex={done ? -1 : 0}
          aria-hidden={done || undefined}
          aria-label="Pasang kembali kotak yang hilang"
          onClick={() => {
            // Klik yang menyusul sebuah drag bukan klik sungguhan.
            if (draggedRef.current) return;
            snapRef.current?.();
          }}
          className={cn(
            "absolute z-10 rounded-[28%] outline-none",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            !done && "cursor-grab active:cursor-grabbing",
          )}
        >
          <span
            data-nf-loose-inner
            className="block size-full rotate-12 rounded-[28%] border border-primary/30 bg-primary shadow-lg"
          />
        </button>
      </div>

      <p
        aria-live="polite"
        className={cn(
          "min-h-5 text-xs transition-colors",
          done ? "font-medium text-primary" : "text-muted-foreground",
        )}
      >
        {done
          ? "Pas! Grid-nya lengkap lagi, tapi halamannya tetap tidak ada."
          : "Psst, seret kotak ungu itu kembali ke tempatnya."}
      </p>
    </div>
  );
}

interface SetupOptions {
  draggedRef: { current: boolean };
  snapRef: { current: (() => void) | null };
  onDone: () => void;
}

function setupAnimation(
  gsap: Gsap,
  Draggable: DraggableClass,
  root: HTMLElement,
  { draggedRef, snapRef, onDone }: SetupOptions,
): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-nf-tile]"));
  const slot = root.querySelector<HTMLElement>("[data-nf-slot]");
  const loose = root.querySelector<HTMLElement>("[data-nf-loose]");
  const inner = root.querySelector<HTMLElement>("[data-nf-loose-inner]");
  if (!slot || !loose || !inner) {
    root.style.opacity = "1";
    return () => {};
  }

  let draggable: InstanceType<DraggableClass> | undefined;
  let completed = false;

  const ctx = gsap.context((self) => {
    gsap.set(root, { opacity: 1 });
    // Rotasi dasar dipegang GSAP (bukan class) supaya bisa dianimasikan.
    gsap.set(inner, { rotation: 12 });

    let float: gsap.core.Tween | undefined;
    let slotPulse: gsap.core.Tween | undefined;

    const startFloat = self.add("startFloat", () => {
      float?.kill();
      if (reduced) {
        gsap.set(inner, { rotation: 12, y: 0, scale: 1 });
        return;
      }
      gsap.to(inner, {
        rotation: 12,
        y: 0,
        scale: 1,
        duration: 0.3,
        ease: "power2.out",
        onComplete: () => {
          if (completed) return;
          float = gsap.to(inner, {
            y: -6,
            rotation: 20,
            duration: 1.4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          });
        },
      });
    }) as () => void;

    const startSlotPulse = () => {
      if (reduced) return;
      slotPulse = gsap.to(slot, {
        scale: 1.1,
        duration: 0.9,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    };

    // ---------- Pinch magnet: kotak dekat kursor "dicubit" ----------
    let magnetOn = false;
    let centers: Array<{ x: number; y: number }> = [];
    // quickTo butuh satu properti; `scale` adalah shorthand scaleX+scaleY.
    const scaleTo = tiles.map((t) => {
      const opts = { duration: 0.35, ease: "power3.out" };
      const sx = gsap.quickTo(t, "scaleX", opts);
      const sy = gsap.quickTo(t, "scaleY", opts);
      return (value: number) => {
        sx(value);
        sy(value);
      };
    });
    const measure = () => {
      centers = tiles.map((t) => {
        const r = t.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    const resetCenters = () => {
      centers = [];
    };
    const onPointerMove = self.add("onPointerMove", (e: PointerEvent) => {
      if (!magnetOn) return;
      if (centers.length === 0) measure();
      const radius = tiles[0].offsetWidth * 3.2;
      centers.forEach((c, i) => {
        const dist = Math.hypot(e.clientX - c.x, e.clientY - c.y);
        const k = Math.max(0, 1 - dist / radius);
        scaleTo[i](1 - 0.25 * k);
      });
    }) as (e: PointerEvent) => void;
    const onPointerLeave = self.add("onPointerLeave", () => {
      scaleTo.forEach((set) => set(1));
    }) as () => void;

    if (finePointer && !reduced) {
      window.addEventListener("pointermove", onPointerMove);
      document.addEventListener("pointerleave", onPointerLeave);
      window.addEventListener("scroll", resetCenters, { passive: true });
      window.addEventListener("resize", resetCenters);
    }

    // ---------- Snap ke slot ----------
    const celebrate = () => {
      if (reduced) return;
      const pieces = [...tiles, loose];
      gsap
        .timeline()
        .to(root, { scale: 0.94, duration: 0.12, ease: "power2.in" })
        .to(root, { scale: 1, duration: 0.8, ease: "elastic.out(1.2, 0.4)" })
        .to(
          pieces,
          {
            y: "-=10",
            duration: 0.18,
            ease: "power1.out",
            yoyo: true,
            repeat: 1,
            // Gelombang kiri → kanan berdasarkan posisi horizontal.
            stagger: (_i: number, el: HTMLElement) =>
              (el.getBoundingClientRect().left - root.getBoundingClientRect().left) *
              0.0018,
          },
          "<",
        );
    };

    const snap = self.add("snap", () => {
      if (completed) return;
      completed = true;
      draggable?.disable();
      float?.kill();
      slotPulse?.kill();
      gsap.set(slot, { scale: 1 });

      const s = slot.getBoundingClientRect();
      const l = loose.getBoundingClientRect();
      const x = Number(gsap.getProperty(loose, "x")) + (s.left - l.left);
      const y = Number(gsap.getProperty(loose, "y")) + (s.top - l.top);

      gsap
        .timeline({ onComplete: onDone })
        .to(loose, {
          x,
          y,
          duration: reduced ? 0 : 0.65,
          ease: "elastic.out(1, 0.6)",
        })
        .to(
          inner,
          {
            rotation: 0,
            y: 0,
            scale: 1,
            duration: reduced ? 0 : 0.35,
            ease: "back.out(2)",
          },
          0,
        )
        .set(slot, { opacity: 0 })
        .add(celebrate);
    }) as () => void;
    snapRef.current = snap;

    const returnHome = self.add("returnHome", () => {
      gsap.to(loose, {
        x: 0,
        y: 0,
        duration: reduced ? 0 : 0.8,
        ease: "elastic.out(1, 0.45)",
      });
      startFloat();
    }) as () => void;

    // ---------- Draggable ----------
    draggable = Draggable.create(loose, {
      type: "x,y",
      bounds: root.closest("main") ?? undefined,
      dragClickables: true,
      zIndexBoost: true,
      minimumMovement: 4,
      onPress() {
        if (completed) return;
        gsap.killTweensOf(loose);
        float?.kill();
        // "Dicubit" & diangkat.
        gsap.to(inner, {
          rotation: 0,
          y: 0,
          scale: reduced ? 1 : 1.12,
          duration: 0.2,
          ease: "power2.out",
        });
      },
      onDragStart() {
        draggedRef.current = true;
      },
      onRelease() {
        // Ditekan tanpa digeser: kembalikan tampilan, klik yang menangani snap.
        if (!this.isDragging && !completed) startFloat();
      },
      onDragEnd() {
        const s = slot.getBoundingClientRect();
        const l = loose.getBoundingClientRect();
        const dist = Math.hypot(s.left - l.left, s.top - l.top);
        if (dist < s.width * 1.1) snap();
        else returnHome();
        // Klik yang menyusul pointerup harus diabaikan.
        setTimeout(() => {
          draggedRef.current = false;
        }, 0);
      },
    })[0];

    // ---------- Entrance ----------
    if (reduced) {
      startFloat();
      magnetOn = true;
      return;
    }

    gsap
      .timeline({
        onComplete: () => {
          magnetOn = true;
          startSlotPulse();
        },
      })
      .from(tiles, {
        y: () => gsap.utils.random(-160, -60),
        rotation: () => gsap.utils.random(-40, 40),
        scale: 0.4,
        opacity: 0,
        duration: 0.9,
        ease: "elastic.out(1, 0.55)",
        stagger: { each: 0.022, from: "random" },
      })
      .from(slot, { scale: 0.5, opacity: 0, duration: 0.4, ease: "back.out(2)" }, "-=0.45")
      .from(
        inner,
        { y: -140, rotation: -120, opacity: 0, duration: 1, ease: "bounce.out" },
        "-=0.35",
      )
      .add(startFloat);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", resetCenters);
      window.removeEventListener("resize", resetCenters);
    };
  }, root);

  return () => {
    draggable?.kill();
    // Tween yang dibuat dari callback onComplete bisa lolos dari context.
    gsap.killTweensOf([root, loose, inner, slot, ...tiles]);
    ctx.revert();
  };
}
