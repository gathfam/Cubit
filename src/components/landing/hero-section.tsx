"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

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

        tl.from(
          "[data-hero-mascot], [data-pinch-stage]",
          {
            scale: 0.35,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "back.out(1.8)",
            clearProps: "opacity,transform",
          },
          "-=0.45",
        );

        gsap.to("[data-hero-mascot]", {
          y: -8,
          rotation: (i: number) => (i % 2 === 0 ? 4 : -4),
          duration: 2.8,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: { each: 0.35, from: "start" },
          delay: 0.85,
        });

        // Articulated two-finger pinching hand animation (runs on both desktop & mobile)
        const pinchTl = gsap.timeline({
          repeat: -1,
          repeatDelay: 0.9,
          delay: 0.55,
        });

        pinchTl.set("[data-hero-pinch-cursor]", {
          x: 24,
          y: 18,
          rotate: 0,
        });
        pinchTl.set("[data-pinch-index]", {
          rotation: 22,
          svgOrigin: "34 26",
        });
        pinchTl.set("[data-pinch-thumb]", {
          rotation: -24,
          svgOrigin: "30 36",
        });
        pinchTl.set("[data-face-happy]", { opacity: 1 });
        pinchTl.set("[data-face-pinched]", { opacity: 0 });
        pinchTl.set("[data-pinch-spark]", { scale: 0.4, opacity: 0 });

        // 1. Open hand glides toward the cube's corner
        pinchTl.to("[data-hero-pinch-cursor]", {
          x: -4,
          y: -2,
          duration: 0.42,
          ease: "power2.out",
        });

        // 2. Two fingers snap shut + cube squishes between thumb and index
        pinchTl.to("[data-pinch-index]", {
          rotation: -8,
          duration: 0.15,
          ease: "power3.inOut",
        });
        pinchTl.to(
          "[data-pinch-thumb]",
          {
            rotation: 12,
            duration: 0.15,
            ease: "power3.inOut",
          },
          "<",
        );
        pinchTl.to(
          "[data-pinch-cube]",
          {
            scaleX: 0.78,
            scaleY: 1.18,
            skewY: -4,
            rotate: -10,
            duration: 0.18,
            ease: "power2.out",
          },
          "<",
        );
        pinchTl.set("[data-face-happy]", { opacity: 0 }, "<");
        pinchTl.set("[data-face-pinched]", { opacity: 1 }, "<");
        pinchTl.fromTo(
          "[data-pinch-spark]",
          { scale: 0.4, opacity: 1 },
          { scale: 1.3, opacity: 0, duration: 0.34, ease: "power2.out" },
          "<",
        );

        // 3. Lift pinched cube & playful wiggle
        pinchTl.to("[data-hero-pinch-cursor]", {
          x: -10,
          y: -22,
          duration: 0.28,
          ease: "power2.out",
        });
        pinchTl.to(
          "[data-pinch-cube]",
          {
            x: -6,
            y: -20,
            duration: 0.28,
            ease: "power2.out",
          },
          "<",
        );
        pinchTl.to("[data-pinch-cube], [data-hero-pinch-cursor]", {
          rotate: -15,
          duration: 0.16,
          ease: "sine.inOut",
        });
        pinchTl.to("[data-pinch-cube], [data-hero-pinch-cursor]", {
          rotate: -6,
          duration: 0.16,
          ease: "sine.inOut",
        });

        // 4. Fingers snap open, pull back, and cube jelly-bounces home
        pinchTl.to("[data-pinch-index]", {
          rotation: 22,
          duration: 0.18,
          ease: "back.out(2)",
        });
        pinchTl.to(
          "[data-pinch-thumb]",
          {
            rotation: -24,
            duration: 0.18,
            ease: "back.out(2)",
          },
          "<",
        );
        pinchTl.to(
          "[data-hero-pinch-cursor]",
          {
            x: 24,
            y: 18,
            rotate: 0,
            duration: 0.38,
            ease: "power2.inOut",
          },
          "<+0.04",
        );
        pinchTl.to(
          "[data-pinch-cube]",
          {
            scaleX: 1,
            scaleY: 1,
            skewY: 0,
            x: 0,
            y: 0,
            rotate: 0,
            duration: 0.72,
            ease: "elastic.out(1.25, 0.35)",
          },
          "<",
        );
        pinchTl.set("[data-face-happy]", { opacity: 1 }, "<+0.1");
        pinchTl.set("[data-face-pinched]", { opacity: 0 }, "<");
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
      className="relative flex min-h-[calc(100svh-1.5rem)] flex-col justify-between overflow-hidden rounded-3xl border border-[#8A2BE2]/10 bg-[#F3E8FF] px-5 pt-5 pb-9 text-[#171717] sm:min-h-[calc(100svh-2.5rem)] sm:px-10 sm:pt-7 sm:pb-12 lg:min-h-[calc(100svh-3rem)]"
    >
      {/* Subtle playground dot-grid surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(138,43,226,0.13)_1.25px,transparent_1.25px)] [background-size:28px_28px] opacity-75"
      />

      <header className="relative z-20 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl py-1 pr-2 transition-transform duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none"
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

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-5 py-24 text-center sm:gap-6 sm:py-16">
        {/* Mascot 1 (Top-Left): 3D Isometric Violet Cube */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute top-2 left-2 sm:top-6 sm:left-4 lg:top-8 lg:left-6"
        >
          <svg
            viewBox="0 0 84 84"
            fill="none"
            className="size-16 -rotate-6 drop-shadow-sm sm:size-22 lg:size-26"
          >
            <path
              d="M42 8L74 24L42 40L10 24L42 8Z"
              fill="#A855F7"
              stroke="#171717"
              strokeOpacity="0.14"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M10 24L42 40V76L10 60V24Z"
              fill="#8A2BE2"
              stroke="#171717"
              strokeOpacity="0.14"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M74 24L42 40V76L74 60V24Z"
              fill="#6D28D9"
              stroke="#171717"
              strokeOpacity="0.14"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <ellipse cx="22" cy="44" rx="2.4" ry="3" fill="#FFFFFF" />
            <ellipse cx="32" cy="49" rx="2.4" ry="3" fill="#FFFFFF" />
            <path
              d="M24 54C25.6 56.4 28.4 57.5 30.2 56.5"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Tiny floating geometric cube (Top-Center-Left) */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute top-10 left-[28%] hidden size-7 rotate-12 rounded-lg border border-[#8A2BE2]/25 bg-[#8A2BE2]/15 sm:block"
        />

        {/* Mascot 2 (Mid-Left): Soft Mint 2x1 Horizontal Bento Block */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute top-[52%] left-1 hidden h-16 w-32 -translate-y-1/2 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#171717]/12 bg-[#ECFDF5] shadow-sm md:flex lg:left-4 lg:h-18 lg:w-38"
        >
          <svg viewBox="0 0 84 40" fill="none" className="h-8 w-20">
            <path
              d="M18 19C20 14.5 25 14.5 27 19"
              stroke="#171717"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M57 19C59 14.5 64 14.5 66 19"
              stroke="#171717"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <ellipse
              cx="14"
              cy="25"
              rx="3.5"
              ry="2"
              fill="#FB7185"
              fillOpacity="0.4"
            />
            <ellipse
              cx="70"
              cy="25"
              rx="3.5"
              ry="2"
              fill="#FB7185"
              fillOpacity="0.4"
            />
            <path
              d="M36 23C38.5 27 45.5 27 48 23"
              stroke="#171717"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Mascot 3 (Bottom-Left): Sky Mist Cube */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute bottom-4 left-6 hidden size-14 rotate-6 items-center justify-center rounded-2xl border-2 border-[#171717]/12 bg-[#EFF6FF] shadow-sm sm:flex lg:bottom-6 lg:left-20 lg:size-18"
        >
          <svg viewBox="0 0 48 48" fill="none" className="size-10 lg:size-12">
            <circle cx="16.5" cy="21" r="2.7" fill="#171717" />
            <circle cx="17.5" cy="20" r="0.9" fill="#FFFFFF" />
            <circle cx="31.5" cy="21" r="2.7" fill="#171717" />
            <circle cx="32.5" cy="20" r="0.9" fill="#FFFFFF" />
            <path
              d="M19 28.5C21.2 31.4 26.8 31.4 29 28.5"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Mascot 4 (Top-Right): Warm Butter Pinch-Target Cube + Articulated Two-Finger Cursor */}
        <div
          aria-hidden="true"
          data-pinch-stage
          className="pointer-events-none absolute top-2 right-4 sm:top-4 sm:right-6 lg:top-6 lg:right-10"
        >
          <div className="relative">
            <div
              data-pinch-cube
              className="grid size-18 rotate-6 place-items-center rounded-2xl border-2 border-[#171717]/14 bg-[#FEF9C3] shadow-md sm:size-24 lg:size-28"
            >
              <svg viewBox="0 0 64 64" fill="none" className="size-14 sm:size-18">
                <g data-face-happy>
                  <ellipse cx="21" cy="27" rx="3.2" ry="4" fill="#171717" />
                  <circle cx="22.2" cy="25.6" r="1.1" fill="#FFFFFF" />
                  <ellipse cx="43" cy="27" rx="3.2" ry="4" fill="#171717" />
                  <circle cx="44.2" cy="25.6" r="1.1" fill="#FFFFFF" />
                  <ellipse
                    cx="15"
                    cy="34"
                    rx="3.5"
                    ry="2"
                    fill="#FB7185"
                    fillOpacity="0.45"
                  />
                  <ellipse
                    cx="49"
                    cy="34"
                    rx="3.5"
                    ry="2"
                    fill="#FB7185"
                    fillOpacity="0.45"
                  />
                  <path
                    d="M26 36C28 39.5 36 39.5 38 36"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                </g>
                <g data-face-pinched className="opacity-0">
                  <path
                    d="M17 24L24 27.5L17 31"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M47 24L40 27.5L47 31"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="32"
                    cy="38"
                    r="3.4"
                    stroke="#171717"
                    strokeWidth="2.4"
                    fill="#FB7185"
                    fillOpacity="0.45"
                  />
                </g>
              </svg>
            </div>

            {/* Pinch spark lines at contact point */}
            <svg
              data-pinch-spark
              viewBox="0 0 40 40"
              fill="none"
              className="pointer-events-none absolute -top-3 -left-3 size-9 opacity-0 motion-reduce:hidden"
            >
              <path
                d="M14 5L16 12M5 15L12 17M24 9L20 15"
                stroke="#8A2BE2"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>

            {/* Articulated two-finger pinching hand cursor */}
            <div
              data-hero-pinch-cursor
              className="pointer-events-none absolute -right-5 -bottom-4 z-20 sm:-right-6 sm:-bottom-5 motion-reduce:hidden"
            >
              <svg
                viewBox="0 0 64 64"
                fill="none"
                className="size-14 drop-shadow-md sm:size-16"
              >
                {/* Index finger (top jaw) */}
                <g data-pinch-index>
                  <path
                    d="M34 26L14 14C11.8 12.7 9 13.5 7.9 15.7C6.8 17.9 7.8 20.6 10 21.8L29 31"
                    fill="#FFFFFF"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                {/* Thumb (bottom jaw) */}
                <g data-pinch-thumb>
                  <path
                    d="M30 36L13 28C10.7 26.9 8 27.9 7.1 30.2C6.2 32.5 7.3 35.1 9.6 36.1L27 44"
                    fill="#FFFFFF"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
                {/* Hand palm & wrist cuff */}
                <g data-pinch-palm>
                  <path
                    d="M27 28C27 24.5 30.5 22 34 22.8L46.5 26C51.2 27.2 54.5 31.4 54.5 36.2V42C54.5 47.8 49.8 52.5 44 52.5H34.5C29.5 52.5 25.5 48.5 25.5 43.5V35.5"
                    fill="#FFFFFF"
                    stroke="#171717"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect
                    x="33"
                    y="45"
                    width="15"
                    height="5"
                    rx="2.5"
                    fill="#8A2BE2"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Mascot 5 (Mid-Right): Crisp White Bento Mini-Card Mascot */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute top-[56%] right-1 hidden h-18 w-32 rotate-6 flex-col justify-between rounded-2xl border-2 border-[#171717]/10 bg-white p-3 shadow-sm md:flex lg:right-4 lg:h-20 lg:w-38"
        >
          <div className="flex items-center justify-between">
            <span className="size-2.5 rounded-full bg-[#8A2BE2]" />
            <span className="h-2 w-10 rounded-full bg-[#171717]/10" />
          </div>
          <svg viewBox="0 0 64 24" fill="none" className="mx-auto h-5 w-14">
            <circle cx="20" cy="9" r="2.4" fill="#171717" />
            <circle cx="44" cy="9" r="2.4" fill="#171717" />
            <path
              d="M27 14C29 17 35 17 37 14"
              stroke="#171717"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Mascot 6 (Bottom-Right): Blush Rose Cube */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute right-6 bottom-4 hidden size-14 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#171717]/12 bg-[#FFF1F2] shadow-sm sm:flex lg:right-20 lg:bottom-6 lg:size-18"
        >
          <svg viewBox="0 0 48 48" fill="none" className="size-10 lg:size-12">
            <circle cx="16.5" cy="21" r="2.6" fill="#171717" />
            <circle cx="31.5" cy="21" r="2.6" fill="#171717" />
            <ellipse
              cx="12"
              cy="26"
              rx="2.5"
              ry="1.6"
              fill="#FB7185"
              fillOpacity="0.45"
            />
            <ellipse
              cx="36"
              cy="26"
              rx="2.5"
              ry="1.6"
              fill="#FB7185"
              fillOpacity="0.45"
            />
            <path
              d="M19 28.5C21 31.2 27 31.2 29 28.5"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Tiny floating geometric mini-cube (Bottom-Center-Right) */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute right-[28%] bottom-10 hidden size-8 -rotate-12 rounded-xl border border-black/10 bg-white/85 shadow-2xs sm:block"
        />

        <h1
          aria-label="Cubit"
          className="relative z-10 flex items-baseline justify-center select-none"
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

        <p
          data-hero-sub
          className="relative z-10 max-w-md text-balance text-center text-sm leading-relaxed text-[#171717]/75 sm:text-lg"
        >
          Susun portofolio bento-mu. Tinggal cubit, geser, jadi.
        </p>
      </div>

      <div className="relative z-20 flex justify-center">
        <button
          type="button"
          onClick={handleScrollToFeatures}
          aria-label="Gulir ke bagian fitur"
          className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-[#8A2BE2] text-white shadow-sm transition-[background-color,transform] duration-150 ease-out hover:scale-105 hover:bg-[#7622C7] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none"
        >
          <HugeiconsIcon icon={ArrowDown01Icon} className="size-5" />
        </button>
      </div>
    </section>
  );
}
