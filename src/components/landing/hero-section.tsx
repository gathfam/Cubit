"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, SparklesIcon } from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP);

const HERO_CHARS = ["C", "u", "b", "i", "t"] as const;

export function HeroSection({
  navAuthSlot,
}: {
  navAuthSlot: React.ReactNode;
}) {
  const heroRef = useRef<HTMLElement | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline();

        tl.from("[data-hero-char]", {
          y: 40,
          scale: 0.72,
          opacity: 0,
          duration: 0.72,
          stagger: 0.06,
          ease: "elastic.out(1, 0.55)",
          clearProps: "opacity,transform",
        });

        tl.from(
          "[data-hero-sticker]",
          {
            scale: 0.4,
            opacity: 0,
            duration: 0.5,
            stagger: 0.09,
            ease: "back.out(2)",
            clearProps: "opacity,transform",
          },
          "-=0.45",
        );

        tl.from(
          "[data-hero-sub]",
          {
            y: 16,
            opacity: 0,
            duration: 0.45,
            ease: "power2.out",
            clearProps: "opacity,transform",
          },
          "-=0.35",
        );

        gsap.to("[data-hero-sticker]", {
          y: -5,
          duration: 2.6,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: { each: 0.35, from: "random" },
          delay: 0.9,
        });
      });
    },
    { scope: heroRef },
  );

  const handleCharEnter = contextSafe((el: HTMLSpanElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      scaleX: 1.09,
      scaleY: 0.86,
      y: -4,
      duration: 0.18,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  const handleCharLeave = contextSafe((el: HTMLSpanElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.55,
      ease: "elastic.out(1, 0.45)",
      overwrite: "auto",
    });
  });

  const handleCharDown = contextSafe((el: HTMLSpanElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      el,
      { scaleX: 0.88, scaleY: 1.12, y: 3 },
      {
        scaleX: 1.09,
        scaleY: 0.86,
        y: -4,
        duration: 0.4,
        ease: "elastic.out(1, 0.45)",
        overwrite: "auto",
      },
    );
  });

  function handleScrollToFeatures() {
    const target = document.getElementById("fitur");
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[min(82svh,700px)] flex-col justify-between overflow-hidden rounded-3xl border border-[#8A2BE2]/10 bg-[#F3E8FF] px-5 pt-5 pb-9 text-[#171717] sm:px-10 sm:pt-7 sm:pb-12"
    >
      <header className="relative z-10 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full py-1 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]"
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-xl bg-[#8A2BE2] shadow-xs"
          >
            <span className="size-2.5 rounded-sm bg-white" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">
            Cubit
          </span>
        </Link>

        {navAuthSlot}
      </header>

      <div className="relative z-10 my-auto flex flex-col items-center gap-4 py-8 text-center sm:gap-5 sm:py-10">
        <div
          data-hero-sticker
          className="inline-flex -rotate-2 items-center gap-1.5 rounded-full border border-black/8 bg-white/95 px-4 py-1.5 text-xs font-medium shadow-xs sm:text-sm"
        >
          <HugeiconsIcon
            icon={SparklesIcon}
            className="size-3.5 text-[#8A2BE2]"
          />
          <span>Portofolio tanpa ngoding</span>
        </div>

        <div className="relative flex flex-col items-center">
          <h1
            aria-label="Cubit"
            className="flex items-baseline justify-center select-none"
          >
            {HERO_CHARS.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                data-hero-char
                onMouseEnter={(e) => handleCharEnter(e.currentTarget)}
                onMouseLeave={(e) => handleCharLeave(e.currentTarget)}
                onPointerDown={(e) => handleCharDown(e.currentTarget)}
                className="inline-block cursor-pointer font-display text-[clamp(4.75rem,17vw,11rem)] leading-[0.9] font-bold tracking-tight text-[#171717]"
              >
                {char}
              </span>
            ))}
          </h1>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-5 sm:gap-3">
            <span
              data-hero-sticker
              className="-rotate-3 rounded-full border border-black/10 bg-[#FEF9C3] px-3.5 py-1 text-xs font-semibold shadow-xs sm:text-sm"
            >
              Gratis
            </span>
            <span
              data-hero-sticker
              className="rotate-3 rounded-full border border-black/10 bg-[#FFF1F2] px-3.5 py-1 text-xs font-semibold shadow-xs sm:text-sm"
            >
              1 Link Unik
            </span>
          </div>
        </div>

        <p
          data-hero-sub
          className="max-w-md text-balance text-center text-sm leading-relaxed text-[#171717]/75 sm:text-lg"
        >
          Susun portofolio bento-mu. Tinggal cubit, geser, jadi.
        </p>
      </div>

      <div className="relative z-10 flex justify-center">
        <button
          type="button"
          onClick={handleScrollToFeatures}
          aria-label="Gulir ke bagian fitur"
          className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-[#8A2BE2] text-white shadow-sm transition-transform duration-200 hover:scale-105 hover:bg-[#7622C7] active:scale-95 motion-reduce:transition-none"
        >
          <HugeiconsIcon icon={ArrowDown01Icon} className="size-5" />
        </button>
      </div>
    </section>
  );
}
