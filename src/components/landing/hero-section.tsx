"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { TEXT_COLOR_PRESETS } from "@/lib/bento/constants";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUpRight01Icon,
  GithubIcon,
  InstagramIcon,
  Link01Icon,
  Linkedin02Icon,
  RefreshIcon,
  Tick02Icon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin);

const HERO_CHARS = ["C", "u", "b", "i", "t"] as const;

const SOCIAL_PLATFORMS = [
  {
    id: "github",
    label: "GitHub",
    handle: "@rakadev",
    icon: GithubIcon,
    badgeClass: "bg-zinc-900 text-white",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@raka.visual",
    icon: InstagramIcon,
    badgeClass:
      "bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    handle: "in/raka",
    icon: Linkedin02Icon,
    badgeClass: "bg-[#0A66C2] text-white",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "@rakastudio",
    icon: YoutubeIcon,
    badgeClass: "bg-[#FF0000] text-white",
  },
] as const;

const HERO_COLOR_PRESETS = TEXT_COLOR_PRESETS.slice(0, 4);

const ART_SCENES = [
  {
    id: "violet",
    title: "Geometri Ungu",
    bgClass: "bg-[#F3E8FF]",
    primary: "#8A2BE2",
    secondary: "#DDD6FE",
  },
  {
    id: "butter",
    title: "Senja Pastel",
    bgClass: "bg-[#FEF9C3]",
    primary: "#F59E0B",
    secondary: "#FDE68A",
  },
  {
    id: "mint",
    title: "Gelombang Mint",
    bgClass: "bg-[#ECFDF5]",
    primary: "#10B981",
    secondary: "#A7F3D0",
  },
] as const;

const SIZE_OPTIONS = [
  { label: "1×1", width: 138, height: 138 },
  { label: "2×1", width: 224, height: 112 },
  { label: "1×2", width: 138, height: 196 },
] as const;

export function HeroSection({
  navAuthSlot,
}: {
  navAuthSlot: React.ReactNode;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [socialIdx, setSocialIdx] = useState(0);
  const [noteBgHex, setNoteBgHex] = useState<string>("#FEF9C3");
  const [artIdx, setArtIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const draggables = Draggable.create("[data-float-card]", {
        type: "x,y",
        bounds: heroRef.current ?? undefined,
        edgeResistance: 0.72,
        inertia: !reducedMotion,
        zIndexBoost: true,
        dragClickables: false,
        cursor: "grab",
        activeCursor: "grabbing",
        onPress(this: Draggable) {
          if (reducedMotion) return;
          const bobEl = (this.target as HTMLElement).querySelector(
            "[data-float-bob]",
          );
          if (!bobEl) return;
          gsap.to(bobEl, {
            scale: 1.04,
            duration: 0.16,
            ease: "power2.out",
            overwrite: "auto",
          });
        },
        onRelease(this: Draggable) {
          if (reducedMotion) return;
          const bobEl = (this.target as HTMLElement).querySelector(
            "[data-float-bob]",
          );
          if (!bobEl) return;
          gsap.to(bobEl, {
            scale: 1,
            duration: 0.45,
            ease: "elastic.out(1.1, 0.45)",
            overwrite: "auto",
          });
        },
      });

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
          "[data-float-bob]",
          {
            scale: 0.65,
            opacity: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: "back.out(1.7)",
            clearProps: "opacity,transform",
          },
          "-=0.4",
        );

        gsap.to("[data-float-bob]", {
          y: -6,
          duration: 2.8,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: { each: 0.35, from: "start" },
          delay: 0.85,
        });
      });

      return () => {
        draggables.forEach((d) => d.kill());
      };
    },
    { scope: heroRef },
  );

  useGSAP(
    () => {
      const box = heroRef.current?.querySelector<HTMLElement>(
        "[data-size-card-box]",
      );
      if (!box) return;
      const target = SIZE_OPTIONS[sizeIdx] ?? SIZE_OPTIONS[0];

      const updateBounds = () => {
        const cardEl = box.closest<HTMLElement>("[data-float-card]");
        if (cardEl) {
          Draggable.get(cardEl)?.update(true);
        }
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(box, { width: target.width, height: target.height });
        updateBounds();
        return;
      }

      gsap.to(box, {
        width: target.width,
        height: target.height,
        duration: 0.52,
        ease: "elastic.out(1, 0.55)",
        overwrite: "auto",
        onComplete: updateBounds,
      });
    },
    { scope: heroRef, dependencies: [sizeIdx] },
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

  function handleTriggerSave() {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    setSaveState("saving");
    saveTimerRef.current = window.setTimeout(() => {
      setSaveState("saved");
      saveTimerRef.current = null;
    }, 650);
  }

  function handleTriggerCopy() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 1600);
  }

  const activeSocial = SOCIAL_PLATFORMS[socialIdx % SOCIAL_PLATFORMS.length];
  const activeArt = ART_SCENES[artIdx % ART_SCENES.length];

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

      <header className="relative z-30 flex items-center justify-between gap-3">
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

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center py-36 text-center sm:py-28">
        {/* 1. Social Link Card (1x1, top-left, always visible) */}
        <div
          data-float-card
          className="absolute top-2 left-1 z-20 sm:top-4 sm:left-4 lg:left-6"
        >
          <div
            data-float-bob
            className="flex size-[118px] flex-col justify-between rounded-2xl border border-black/10 bg-white p-3 text-left shadow-sm sm:size-[136px] sm:p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-xl shadow-xs sm:size-10",
                  activeSocial.badgeClass,
                )}
              >
                <HugeiconsIcon
                  icon={activeSocial.icon}
                  className="size-4.5 sm:size-5"
                />
              </span>
              <button
                type="button"
                data-clickable="true"
                onClick={() => setSocialIdx((prev) => prev + 1)}
                aria-label="Ganti platform sosial"
                className="grid size-7 cursor-pointer place-items-center rounded-full border border-black/10 bg-[#FCFCFD] text-[#171717]/70 transition-[background-color,color,transform] duration-150 hover:border-[#8A2BE2]/40 hover:text-[#8A2BE2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]"
              >
                <HugeiconsIcon icon={RefreshIcon} className="size-3.5" />
              </button>
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold sm:text-sm">
                {activeSocial.label}
              </p>
              <p className="truncate text-[11px] text-[#171717]/60">
                {activeSocial.handle}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Pastel Text Card (2x1, top-right, always visible) */}
        <div
          data-float-card
          className="absolute top-2 right-1 z-20 sm:top-4 sm:right-4 lg:right-6"
        >
          <div
            data-float-bob
            style={{ backgroundColor: noteBgHex }}
            className="flex h-[112px] w-[196px] flex-col justify-between rounded-2xl border border-black/10 p-3 text-left shadow-sm transition-colors duration-200 sm:h-[124px] sm:w-[244px] sm:p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[#171717]/65">
                Catatan Pastel
              </span>
              <div className="flex items-center gap-1.5">
                {HERO_COLOR_PRESETS.map((preset) => {
                  const active =
                    noteBgHex.toUpperCase() === preset.bgHex.toUpperCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-clickable="true"
                      onClick={() => setNoteBgHex(preset.bgHex)}
                      aria-label={`Pilih warna ${preset.label}`}
                      style={{ backgroundColor: preset.bgHex }}
                      className={cn(
                        "size-3.5 cursor-pointer rounded-full border border-black/20 transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]",
                        active && "scale-110 ring-2 ring-[#8A2BE2] ring-offset-1",
                      )}
                    />
                  );
                })}
              </div>
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold sm:text-base">
                Pilih warna sesukamu
              </p>
              <p className="truncate text-[11px] text-[#171717]/70 sm:text-xs">
                Klik titik warna atau geser kartu ini.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Image Showcase Card (1x2 portrait, mid-left, desktop/tablet) */}
        <div
          data-float-card
          className="absolute top-[34%] left-2 z-20 hidden md:block lg:left-4"
        >
          <div
            data-float-bob
            className="flex h-[200px] w-[146px] flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white p-2.5 text-left shadow-sm"
          >
            <div
              className={cn(
                "relative flex flex-1 items-center justify-center overflow-hidden rounded-xl transition-colors duration-200",
                activeArt.bgClass,
              )}
            >
              <svg viewBox="0 0 120 120" fill="none" className="size-24">
                <circle
                  cx="44"
                  cy="48"
                  r="24"
                  fill={activeArt.secondary}
                />
                <rect
                  x="50"
                  y="44"
                  width="44"
                  height="44"
                  rx="12"
                  fill={activeArt.primary}
                />
                <circle cx="84" cy="28" r="8" fill="#171717" fillOpacity="0.14" />
              </svg>
              <button
                type="button"
                data-clickable="true"
                onClick={() => setArtIdx((prev) => prev + 1)}
                aria-label="Ganti karya visual"
                className="absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-full border border-black/10 bg-white/90 text-[#171717] shadow-2xs transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]"
              >
                <HugeiconsIcon icon={RefreshIcon} className="size-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-1 pt-2 px-0.5">
              <span className="truncate text-xs font-semibold">
                {activeArt.title}
              </span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                className="size-3.5 shrink-0 text-[#171717]/50"
              />
            </div>
          </div>
        </div>

        {/* 4. Modular Size Card (Violet, mid-right, desktop/tablet) */}
        <div
          data-float-card
          className="absolute top-[33%] right-2 z-20 hidden md:block lg:right-4"
        >
          <div
            data-float-bob
            data-size-card-box
            style={{ width: SIZE_OPTIONS[0].width, height: SIZE_OPTIONS[0].height }}
            className="flex flex-col justify-between overflow-hidden rounded-2xl bg-[#8A2BE2] p-3 text-left text-white shadow-sm"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="truncate text-[11px] font-medium text-white/80">
                Ukuran
              </span>
              <span className="font-display text-xs font-bold">
                {SIZE_OPTIONS[sizeIdx].label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {SIZE_OPTIONS.map((opt, idx) => {
                const active = idx === sizeIdx;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    data-clickable="true"
                    onClick={() => setSizeIdx(idx)}
                    aria-label={`Ubah ukuran kartu ke ${opt.label}`}
                    className={cn(
                      "cursor-pointer rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                      active
                        ? "bg-white text-[#8A2BE2]"
                        : "bg-white/15 text-white hover:bg-white/25",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Auto-Save Status Card (2x1 compact, bottom-left, tablet/desktop) */}
        <div
          data-float-card
          className="absolute bottom-3 left-3 z-20 hidden sm:block lg:bottom-5 lg:left-12"
        >
          <div
            data-float-bob
            className="flex h-[90px] w-[224px] items-center justify-between gap-3 rounded-2xl border border-black/10 bg-[#ECFDF5] px-3.5 py-3 text-left shadow-sm"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full text-white",
                    saveState === "saved" ? "bg-emerald-600" : "bg-[#8A2BE2]",
                  )}
                >
                  <HugeiconsIcon
                    icon={saveState === "saved" ? Tick02Icon : RefreshIcon}
                    className={cn(
                      "size-3",
                      saveState === "saving" && "animate-spin",
                    )}
                  />
                </span>
                <span className="truncate text-xs font-semibold">
                  {saveState === "saved" ? "Tersimpan" : "Menyimpan..."}
                </span>
              </div>
              <p className="mt-1 truncate text-[11px] text-[#171717]/65">
                Auto-save 2,5 detik
              </p>
            </div>
            <button
              type="button"
              data-clickable="true"
              onClick={handleTriggerSave}
              className="shrink-0 cursor-pointer rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#171717] transition-colors hover:border-[#8A2BE2]/40 hover:text-[#8A2BE2] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]"
            >
              Simpan
            </button>
          </div>
        </div>

        {/* 6. Public Link Card (2x1 compact, bottom-right, tablet/desktop) */}
        <div
          data-float-card
          className="absolute right-3 bottom-3 z-20 hidden sm:block lg:right-12 lg:bottom-5"
        >
          <div
            data-float-bob
            className="flex h-[90px] w-[224px] items-center justify-between gap-3 rounded-2xl border border-black/10 bg-white px-3.5 py-3 text-left shadow-sm"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]">
                <HugeiconsIcon icon={Link01Icon} className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">cubit.app/kamu</p>
                <p className="truncate text-[11px] text-[#171717]/60">
                  Satu tautan publik
                </p>
              </div>
            </div>
            <button
              type="button"
              data-clickable="true"
              onClick={handleTriggerCopy}
              className={cn(
                "shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]",
                copied
                  ? "bg-emerald-600 text-white"
                  : "bg-[#8A2BE2] text-white hover:bg-[#7622C7]",
              )}
            >
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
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

      <div className="relative z-30 flex justify-center">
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
