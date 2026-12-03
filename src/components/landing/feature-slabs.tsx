"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  GithubIcon,
  Link01Icon,
  SparklesIcon,
  TextFontIcon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const SIZE_TIERS = [
  {
    size: "1×1",
    label: "Ringkas",
    className: "text-xl sm:text-2xl font-medium",
  },
  {
    size: "2×1",
    label: "Horizontal",
    className: "text-2xl sm:text-3xl font-semibold",
  },
  {
    size: "1×2",
    label: "Vertikal",
    className: "text-3xl sm:text-4xl font-semibold",
  },
  {
    size: "2×2",
    label: "Sorotan",
    className: "text-4xl sm:text-5xl font-bold",
  },
] as const;

const MORPH_FRAMES: Array<{ width: string; height: string }> = [
  { width: "calc(50% - 4px)", height: "calc(50% - 4px)" },
  { width: "100%", height: "calc(50% - 4px)" },
  { width: "calc(50% - 4px)", height: "100%" },
  { width: "100%", height: "100%" },
];

export function FeatureSlabs() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeSizeIdx, setActiveSizeIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveSizeIdx((prev) => (prev + 1) % SIZE_TIERS.length);
    }, 1900);
    return () => window.clearInterval(timer);
  }, []);

  useGSAP(
    () => {
      const card =
        sectionRef.current?.querySelector<HTMLElement>("[data-morph-card]");
      if (!card) return;
      const frame = MORPH_FRAMES[activeSizeIdx] ?? MORPH_FRAMES[0];

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(card, frame);
        return;
      }

      gsap.to(card, {
        width: frame.width,
        height: frame.height,
        duration: 0.56,
        ease: "elastic.out(1, 0.55)",
        overwrite: "auto",
      });
    },
    { scope: sectionRef, dependencies: [activeSizeIdx] },
  );

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const revealTl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 86%",
            once: true,
          },
        });

        revealTl.from("[data-feature-slab]", {
          y: 26,
          opacity: 0,
          duration: 0.55,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        revealTl.from(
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

        const dragLoop = gsap.timeline({
          repeat: -1,
          repeatDelay: 0.7,
          delay: 0.4,
        });

        // Move 1: Card A (0,0) -> (2,1)
        dragLoop.set("[data-demo-cursor]", {
          opacity: 1,
          xPercent: 0,
          yPercent: 0,
        });
        dragLoop.to("[data-demo-cursor]", {
          scale: 0.85,
          duration: 0.14,
          ease: "power2.out",
        });
        dragLoop.to(
          "[data-demo-a]",
          {
            scale: 1.05,
            rotate: 2.5,
            zIndex: 20,
            duration: 0.16,
            ease: "power2.out",
          },
          "<",
        );
        dragLoop.to(
          "[data-target-2-1]",
          { opacity: 1, duration: 0.15, ease: "power2.out" },
          "<",
        );
        dragLoop.to("[data-demo-a], [data-demo-cursor]", {
          xPercent: 200,
          yPercent: 100,
          duration: 0.62,
          ease: "power3.inOut",
        });
        dragLoop.to(
          "[data-target-2-1]",
          { opacity: 0, duration: 0.14, ease: "power2.out" },
          "-=0.06",
        );
        dragLoop.to("[data-demo-a]", {
          scale: 1,
          rotate: 0,
          zIndex: 10,
          duration: 0.42,
          ease: "elastic.out(1.1, 0.45)",
        });
        dragLoop.to(
          "[data-demo-cursor]",
          { scale: 1, duration: 0.18, ease: "power2.out" },
          "<",
        );

        // Move 2: Card B (1,0 spanning 2 cols) -> (0,0)
        dragLoop.to("[data-demo-cursor]", {
          xPercent: 150,
          yPercent: 0,
          duration: 0.42,
          ease: "power2.inOut",
        });
        dragLoop.to("[data-demo-cursor]", {
          scale: 0.85,
          duration: 0.14,
          ease: "power2.out",
        });
        dragLoop.to(
          "[data-demo-b]",
          {
            scale: 1.04,
            rotate: -1.8,
            zIndex: 20,
            duration: 0.16,
            ease: "power2.out",
          },
          "<",
        );
        dragLoop.to(
          "[data-target-0-0-wide]",
          { opacity: 1, duration: 0.15, ease: "power2.out" },
          "<",
        );
        dragLoop.to("[data-demo-b]", {
          xPercent: -50,
          duration: 0.56,
          ease: "power3.inOut",
        });
        dragLoop.to(
          "[data-demo-cursor]",
          {
            xPercent: 50,
            duration: 0.56,
            ease: "power3.inOut",
          },
          "<",
        );
        dragLoop.to(
          "[data-target-0-0-wide]",
          { opacity: 0, duration: 0.14, ease: "power2.out" },
          "-=0.06",
        );
        dragLoop.to("[data-demo-b]", {
          scale: 1,
          rotate: 0,
          zIndex: 10,
          duration: 0.42,
          ease: "elastic.out(1.1, 0.45)",
        });
        dragLoop.to(
          "[data-demo-cursor]",
          { scale: 1, duration: 0.18, ease: "power2.out" },
          "<",
        );

        // Move 3: Card A (2,1) -> (0,0) while Card B shifts back to (1,0)
        dragLoop.to("[data-demo-cursor]", {
          xPercent: 200,
          yPercent: 100,
          duration: 0.45,
          ease: "power2.inOut",
        });
        dragLoop.to("[data-demo-cursor]", {
          scale: 0.85,
          duration: 0.14,
          ease: "power2.out",
        });
        dragLoop.to(
          "[data-demo-a]",
          {
            scale: 1.05,
            rotate: 2.2,
            zIndex: 20,
            duration: 0.16,
            ease: "power2.out",
          },
          "<",
        );
        dragLoop.to(
          "[data-target-0-0]",
          { opacity: 1, duration: 0.15, ease: "power2.out" },
          "<",
        );
        dragLoop.to("[data-demo-a], [data-demo-cursor]", {
          xPercent: 0,
          yPercent: 0,
          duration: 0.65,
          ease: "power3.inOut",
        });
        dragLoop.to(
          "[data-demo-b]",
          {
            xPercent: 0,
            duration: 0.45,
            ease: "power3.out",
          },
          "<+0.12",
        );
        dragLoop.to(
          "[data-target-0-0]",
          { opacity: 0, duration: 0.14, ease: "power2.out" },
          "-=0.06",
        );
        dragLoop.to("[data-demo-a]", {
          scale: 1,
          rotate: 0,
          zIndex: 10,
          duration: 0.42,
          ease: "elastic.out(1.1, 0.45)",
        });
        dragLoop.to(
          "[data-demo-cursor]",
          { scale: 1, duration: 0.18, ease: "power2.out" },
          "<",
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
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <ul className="flex flex-col gap-2 sm:gap-2.5">
            {SIZE_TIERS.map((tier, idx) => {
              const isActive = idx === activeSizeIdx;
              return (
                <li key={tier.size} data-size-row>
                  <button
                    type="button"
                    onClick={() => setActiveSizeIdx(idx)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg text-left font-display leading-tight tracking-tight transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white",
                      tier.className,
                      isActive
                        ? "text-white opacity-100"
                        : "text-white opacity-45 hover:opacity-80",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 shrink-0 rounded-full bg-white transition-transform duration-200",
                        isActive ? "scale-100" : "scale-0",
                      )}
                    />
                    <span>
                      {tier.size} <span className="opacity-70">·</span>{" "}
                      {tier.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div
            aria-hidden="true"
            className="mx-auto aspect-square w-[184px] rounded-2xl border border-white/20 bg-white/10 p-2.5 sm:mr-0 sm:ml-auto sm:w-[212px]"
          >
            <div className="relative h-full w-full">
              <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-dashed border-white/25 bg-white/[0.04]"
                  />
                ))}
              </div>

              <div
                data-morph-card
                style={{ width: "calc(50% - 4px)", height: "calc(50% - 4px)" }}
                className="absolute top-0 left-0 flex flex-col justify-between overflow-hidden rounded-xl bg-white p-3 text-[#171717] shadow-md"
              >
                {activeSizeIdx === 0 ? (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="grid size-10 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]">
                      <HugeiconsIcon icon={SparklesIcon} className="size-5" />
                    </span>
                  </div>
                ) : activeSizeIdx === 1 ? (
                  <div className="flex h-full items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]">
                      <HugeiconsIcon icon={SparklesIcon} className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="h-2.5 w-3/4 rounded-full bg-[#171717]/85" />
                      <div className="h-2 w-1/2 rounded-full bg-[#171717]/30" />
                    </div>
                  </div>
                ) : activeSizeIdx === 2 ? (
                  <div className="flex h-full flex-col justify-between">
                    <span className="grid size-9 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]">
                      <HugeiconsIcon icon={SparklesIcon} className="size-4" />
                    </span>
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-4/5 rounded-full bg-[#171717]/85" />
                      <div className="h-2 w-full rounded-full bg-[#171717]/30" />
                      <div className="h-2 w-2/3 rounded-full bg-[#171717]/30" />
                    </div>
                  </div>
                ) : (
                  <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                      <span className="grid size-11 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]">
                        <HugeiconsIcon icon={SparklesIcon} className="size-5" />
                      </span>
                      <span className="h-5 w-14 rounded-full bg-[#8A2BE2]/15" />
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 w-3/4 rounded-full bg-[#171717]/85" />
                      <div className="h-2 w-full rounded-full bg-[#171717]/30" />
                      <div className="h-2 w-5/6 rounded-full bg-[#171717]/30" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="max-w-[42ch] text-xs leading-relaxed text-white/80 sm:text-sm">
          Setiap kartu beradaptasi rapi, dari ikon ringkas sampai showcase besar.
        </p>
      </div>

      <div
        data-feature-slab
        className="flex flex-col justify-between gap-4 rounded-3xl border border-black/5 bg-[#FEF9C3] p-6 text-[#171717] sm:p-8"
      >
        <h2 className="font-display text-2xl leading-snug font-bold tracking-tight sm:text-3xl">
          Tinggal cubit &amp; geser.
        </h2>

        <div
          aria-hidden="true"
          className="rounded-2xl border border-black/8 bg-[#FCFCFD] p-2.5 shadow-2xs sm:p-3"
        >
          <div className="relative h-[212px] w-full sm:h-[236px]">
            {/* 6-slot dashed background cells */}
            <div className="grid h-full w-full grid-cols-3 grid-rows-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="p-1.5">
                  <div className="h-full w-full rounded-xl border border-dashed border-black/10 bg-black/[0.015]" />
                </div>
              ))}
            </div>

            {/* Dashed drop-mark indicators */}
            <div
              data-target-2-1
              className="pointer-events-none absolute top-1/2 left-2/3 h-1/2 w-1/3 p-1.5 opacity-0"
            >
              <div className="h-full w-full rounded-xl border-2 border-dashed border-[#8A2BE2] bg-[#8A2BE2]/10" />
            </div>
            <div
              data-target-0-0-wide
              className="pointer-events-none absolute top-0 left-0 h-1/2 w-2/3 p-1.5 opacity-0"
            >
              <div className="h-full w-full rounded-xl border-2 border-dashed border-[#8A2BE2] bg-[#8A2BE2]/10" />
            </div>
            <div
              data-target-0-0
              className="pointer-events-none absolute top-0 left-0 h-1/2 w-1/3 p-1.5 opacity-0"
            >
              <div className="h-full w-full rounded-xl border-2 border-dashed border-[#8A2BE2] bg-[#8A2BE2]/10" />
            </div>

            {/* Card A (1x1) at (0,0) */}
            <div
              data-demo-a
              className="absolute top-0 left-0 z-10 h-1/2 w-1/3 p-1.5"
            >
              <div className="flex h-full w-full flex-col justify-between rounded-xl bg-[#8A2BE2] p-3 text-white shadow-sm">
                <HugeiconsIcon icon={TextFontIcon} className="size-4" />
                <div className="space-y-1">
                  <div className="h-2 w-2/3 rounded-full bg-white/90" />
                  <div className="h-1.5 w-1/2 rounded-full bg-white/55" />
                </div>
              </div>
            </div>

            {/* Card B (2x1) at (1,0) */}
            <div
              data-demo-b
              className="absolute top-0 left-1/3 z-10 h-1/2 w-2/3 p-1.5"
            >
              <div className="flex h-full w-full items-center justify-between gap-2 rounded-xl border border-black/10 bg-white p-3 shadow-xs">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white">
                    <HugeiconsIcon icon={GithubIcon} className="size-4" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="h-2 w-16 rounded-full bg-[#171717]/80" />
                    <div className="h-1.5 w-11 rounded-full bg-[#171717]/35" />
                  </div>
                </div>
                <span className="hidden h-5 w-10 shrink-0 rounded-full border border-black/10 bg-[#FCFCFD] sm:block" />
              </div>
            </div>

            {/* Card C (1x1) at (0,1) */}
            <div className="absolute top-1/2 left-0 z-0 h-1/2 w-1/3 p-1.5">
              <div className="flex h-full w-full flex-col justify-between rounded-xl border border-black/8 bg-[#F3E8FF] p-3">
                <div className="h-2 w-1/2 rounded-full bg-[#171717]/75" />
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-[#171717]/30" />
                  <div className="h-1.5 w-4/5 rounded-full bg-[#171717]/30" />
                </div>
              </div>
            </div>

            {/* Card D (1x1) at (1,1) */}
            <div className="absolute top-1/2 left-1/3 z-0 h-1/2 w-1/3 p-1.5">
              <div className="flex h-full w-full flex-col justify-between rounded-xl border border-black/8 bg-[#ECFDF5] p-3">
                <span className="grid size-7 place-items-center rounded-lg bg-white text-[#171717] shadow-2xs">
                  <HugeiconsIcon icon={Link01Icon} className="size-3.5" />
                </span>
                <div className="h-2 w-3/4 rounded-full bg-[#171717]/70" />
              </div>
            </div>

            {/* Animated pointer cursor */}
            <div
              data-demo-cursor
              className="pointer-events-none absolute top-0 left-0 z-30 flex h-1/2 w-1/3 items-center justify-center opacity-0 motion-reduce:hidden"
            >
              <svg
                width="26"
                height="28"
                viewBox="0 0 26 28"
                fill="none"
                className="translate-x-2 translate-y-2 drop-shadow-md"
              >
                <path
                  d="M4.5 3.5L21 13.5L13.2 15.6L9.4 23L4.5 3.5Z"
                  fill="#171717"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
