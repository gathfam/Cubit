"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DragDropVerticalIcon,
  Link01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SIZE_TIERS = [
  {
    size: "1×1",
    label: "Ringkas",
    className: "text-xl sm:text-2xl font-medium text-white/80",
  },
  {
    size: "2×1",
    label: "Horizontal",
    className: "text-2xl sm:text-3xl font-semibold text-white/90",
  },
  {
    size: "1×2",
    label: "Vertikal",
    className: "text-3xl sm:text-4xl font-semibold text-white/95",
  },
  {
    size: "2×2",
    label: "Sorotan",
    className: "text-4xl sm:text-5xl font-bold text-white",
  },
] as const;

const BENEFITS = [
  {
    icon: DragDropVerticalIcon,
    title: "Drag & Drop bebas",
    detail: "Geser dan susun kartu langsung di kanvas 2D.",
  },
  {
    icon: Tick02Icon,
    title: "Auto-Save 2,5 detik",
    detail: "Tersimpan otomatis tanpa repot tekan tombol simpan.",
  },
  {
    icon: Link01Icon,
    title: "Satu link publik",
    detail: "Bagikan /namakamu yang rapi di desktop & HP.",
  },
] as const;

export function FeatureSlabs() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 86%",
            once: true,
          },
        });

        tl.from("[data-feature-slab]", {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        tl.from(
          "[data-size-row]",
          {
            x: -18,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "back.out(1.6)",
            clearProps: "opacity,transform",
          },
          "-=0.35",
        );

        tl.from(
          "[data-feature-dot]",
          {
            scale: 0,
            duration: 0.5,
            ease: "elastic.out(1, 0.5)",
            clearProps: "transform",
          },
          "-=0.25",
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="fitur"
      ref={sectionRef}
      className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2"
    >
      <div
        data-feature-slab
        className="flex flex-col justify-between gap-6 rounded-3xl bg-[#8A2BE2] p-7 text-white sm:p-10"
      >
        <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white/95">
          4 ukuran modular
        </span>

        <ul className="flex flex-col gap-2 sm:gap-2.5">
          {SIZE_TIERS.map((tier) => (
            <li
              key={tier.size}
              data-size-row
              className={`font-display leading-tight tracking-tight ${tier.className}`}
            >
              <span>{tier.size}</span>{" "}
              <span className="opacity-70">·</span> {tier.label}
            </li>
          ))}
        </ul>

        <p className="text-xs leading-relaxed text-white/80 sm:text-sm">
          Setiap kartu beradaptasi rapi — dari ikon ringkas sampai showcase besar.
        </p>
      </div>

      <div
        data-feature-slab
        className="flex flex-col justify-between gap-6 rounded-3xl border border-black/5 bg-[#FEF9C3] p-7 text-[#171717] sm:p-10"
      >
        <div className="flex flex-col gap-5">
          <h2 className="font-display text-2xl leading-snug font-bold tracking-tight sm:text-3xl">
            Bikin portofolio rasanya kayak main susun balok.
          </h2>

          <ul className="flex flex-col gap-3">
            {BENEFITS.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-xl bg-white/85 text-[#8A2BE2] shadow-2xs">
                  <HugeiconsIcon icon={item.icon} className="size-4" />
                </span>
                <div className="min-w-0 text-sm leading-snug">
                  <span className="font-semibold">{item.title}</span>{" "}
                  <span className="text-[#171717]/75">— {item.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center py-2" aria-hidden="true">
          <div className="h-0.5 w-full rounded-full bg-[#171717]/20" />
          <span
            data-feature-dot
            className="absolute left-1/2 size-4 -translate-x-1/2 rounded-full border-2 border-[#FEF9C3] bg-[#8A2BE2] shadow-xs"
          />
        </div>
      </div>
    </section>
  );
}
