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
          "[data-hero-mascot], [data-pinch-cube]",
          {
            scale: 0.35,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "back.out(1.8)",
            clearProps: "opacity,transform",
          },
          "-=0.4",
        );

        gsap.to("[data-hero-mascot]", {
          y: -8,
          rotation: (i: number) => (i % 2 === 0 ? 4 : -4),
          duration: 2.9,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: { each: 0.4, from: "start" },
          delay: 0.85,
        });

        // Looping pinching cursor animation on the Warm Butter mascot cube
        const pinchTl = gsap.timeline({
          repeat: -1,
          repeatDelay: 1.15,
          delay: 0.9,
        });

        pinchTl.set("[data-hero-pinch-cursor]", {
          x: 26,
          y: 22,
          scale: 1,
          rotate: 0,
          opacity: 1,
        });
        pinchTl.set("[data-face-happy]", { opacity: 1 });
        pinchTl.set("[data-face-pinched]", { opacity: 0 });
        pinchTl.set("[data-pinch-spark]", { scale: 0.4, opacity: 0 });

        // 1. Cursor glides onto cube
        pinchTl.to("[data-hero-pinch-cursor]", {
          x: 2,
          y: 2,
          duration: 0.42,
          ease: "power2.out",
        });

        // 2. Pinch squeeze + lift cube + cute surprised face
        pinchTl.to("[data-hero-pinch-cursor]", {
          scale: 0.84,
          rotate: -12,
          duration: 0.16,
          ease: "power2.out",
        });
        pinchTl.to(
          "[data-pinch-cube]",
          {
            scaleX: 0.84,
            scaleY: 1.14,
            x: -6,
            y: -14,
            rotate: -8,
            duration: 0.22,
            ease: "back.out(2)",
          },
          "<",
        );
        pinchTl.to(
          "[data-hero-pinch-cursor]",
          {
            x: -4,
            y: -12,
            duration: 0.22,
            ease: "back.out(2)",
          },
          "<",
        );
        pinchTl.set("[data-face-happy]", { opacity: 0 }, "<");
        pinchTl.set("[data-face-pinched]", { opacity: 1 }, "<");
        pinchTl.fromTo(
          "[data-pinch-spark]",
          { scale: 0.4, opacity: 1 },
          { scale: 1.25, opacity: 0, duration: 0.34, ease: "power2.out" },
          "<",
        );

        // 3. Brief playful hold, then elastic release
        pinchTl.to(
          "[data-hero-pinch-cursor]",
          {
            x: 26,
            y: 22,
            scale: 1,
            rotate: 0,
            duration: 0.42,
            ease: "power2.inOut",
          },
          "+=0.35",
        );
        pinchTl.to(
          "[data-pinch-cube]",
          {
            scaleX: 1,
            scaleY: 1,
            x: 0,
            y: 0,
            rotate: 0,
            duration: 0.65,
            ease: "elastic.out(1.2, 0.38)",
          },
          "<",
        );
        pinchTl.set("[data-face-happy]", { opacity: 1 }, "<+0.08");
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

      <div className="relative z-10 my-auto flex flex-1 flex-col items-center justify-center gap-5 py-20 text-center sm:gap-6 sm:py-16">
        {/* Top-left floating isometric violet cube mascot */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute top-3 left-1 sm:top-8 sm:left-6 md:left-14"
        >
          <svg
            viewBox="0 0 84 84"
            fill="none"
            className="size-14 -rotate-6 drop-shadow-sm sm:size-20"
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
            {/* Cute eyes & smile on left face */}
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

        {/* Top-right Warm Butter cube mascot + pinching hand cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-2 sm:top-8 sm:right-8 md:right-16"
        >
          <div className="relative">
            <div
              data-pinch-cube
              className="grid size-16 rotate-6 place-items-center rounded-2xl border-2 border-[#171717]/12 bg-[#FEF9C3] shadow-sm sm:size-20"
            >
              <svg viewBox="0 0 64 64" fill="none" className="size-12 sm:size-14">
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
                    r="3.2"
                    stroke="#171717"
                    strokeWidth="2.4"
                    fill="#FB7185"
                    fillOpacity="0.4"
                  />
                </g>
              </svg>
            </div>

            {/* Pinch spark */}
            <svg
              data-pinch-spark
              viewBox="0 0 40 40"
              fill="none"
              className="pointer-events-none absolute -top-3 -left-3 size-8 opacity-0 motion-reduce:hidden"
            >
              <path
                d="M14 6L16 12M6 15L12 17M23 10L20 15"
                stroke="#8A2BE2"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>

            {/* Pinching hand cursor */}
            <div
              data-hero-pinch-cursor
              className="pointer-events-none absolute -right-2 -bottom-2 z-20 opacity-0 motion-reduce:hidden"
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 36 36"
                fill="none"
                className="drop-shadow-md"
              >
                <path
                  d="M14 14.5C14 12.6 15.5 11 17.5 11C19.2 11 20.6 12.2 20.9 13.8L22.5 13.4C24.2 13 25.8 14.1 26.1 15.8L27.2 15.6C28.8 15.3 30.3 16.5 30.3 18.2V23.2C30.3 27.5 26.8 31 22.5 31H18.4C15.6 31 13.1 29.5 11.7 27.1L7.8 20.6C7 19.2 7.5 17.4 8.9 16.7C10.2 16 11.8 16.4 12.6 17.6L14 19.6V14.5Z"
                  fill="#FFFFFF"
                  stroke="#171717"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M10.5 11.5L13.5 14.5"
                  stroke="#8A2BE2"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom-left Soft Mint 2x1 block mascot */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute bottom-5 left-5 hidden h-12 w-24 -rotate-6 items-center justify-center rounded-2xl border-2 border-[#171717]/12 bg-[#ECFDF5] shadow-sm sm:flex md:bottom-8 md:left-16"
        >
          <svg viewBox="0 0 72 36" fill="none" className="h-7 w-16">
            <path
              d="M16 17C17.5 13.5 21.5 13.5 23 17"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M49 17C50.5 13.5 54.5 13.5 56 17"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M31 21C32.8 24.2 39.2 24.2 41 21"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Bottom-right Blush Rose mini cube mascot */}
        <div
          aria-hidden="true"
          data-hero-mascot
          className="pointer-events-none absolute right-5 bottom-5 hidden size-14 rotate-6 items-center justify-center rounded-2xl border-2 border-[#171717]/12 bg-[#FFF1F2] shadow-sm sm:flex md:right-16 md:bottom-8"
        >
          <svg viewBox="0 0 48 48" fill="none" className="size-10">
            <circle cx="16.5" cy="21" r="2.6" fill="#171717" />
            <circle cx="31.5" cy="21" r="2.6" fill="#171717" />
            <path
              d="M19 28.5C21 31.2 27 31.2 29 28.5"
              stroke="#171717"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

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
