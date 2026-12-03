"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { TEXT_COLOR_PRESETS } from "@/lib/bento/constants";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowExpand01Icon,
  ArrowShrink01Icon,
  ArrowUpRight01Icon,
  GithubIcon,
  InstagramIcon,
  ShuffleIcon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, Flip);

type DemoCardId = "note" | "github" | "instagram" | "status";

interface DemoCardState {
  id: DemoCardId;
  colSpan: 1 | 2;
}

const INITIAL_CARDS: DemoCardState[] = [
  { id: "note", colSpan: 2 },
  { id: "github", colSpan: 1 },
  { id: "instagram", colSpan: 1 },
  { id: "status", colSpan: 2 },
];

const MINI_COLOR_PRESETS = TEXT_COLOR_PRESETS.slice(0, 4);

const STATUS_MOODS = [
  { emoji: "✨", text: "Siap kolaborasi" },
  { emoji: "☕", text: "Lagi ngoding" },
  { emoji: "🎨", text: "Buka komisi" },
] as const;

export function MiniPlayground() {
  const playgroundRef = useRef<HTMLElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [cards, setCards] = useState<DemoCardState[]>(INITIAL_CARDS);
  const [noteBgHex, setNoteBgHex] = useState<string>("#F3E8FF");
  const [statusIdx, setStatusIdx] = useState<number>(0);

  const { contextSafe } = useGSAP(
    () => {
      const state = flipStateRef.current;
      if (!state) return;
      flipStateRef.current = null;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        Flip.from(state, {
          duration: 0.5,
          ease: "elastic.out(1, 0.58)",
          scale: true,
          nested: true,
        });
      });
    },
    { scope: playgroundRef, dependencies: [cards] },
  );

  function captureFlipSnapshot() {
    if (!playgroundRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes =
      playgroundRef.current.querySelectorAll<HTMLElement>("[data-demo-card]");
    if (nodes.length === 0) return;
    gsap.killTweensOf(nodes);
    flipStateRef.current = Flip.getState(nodes);
  }

  function handleToggleSize(id: DemoCardId) {
    captureFlipSnapshot();
    setCards((prev) =>
      prev.map((card) =>
        card.id === id
          ? { ...card, colSpan: card.colSpan === 1 ? 2 : 1 }
          : card,
      ),
    );
  }

  function handleShuffle() {
    captureFlipSnapshot();
    setCards((prev) => {
      const next = [...prev];
      for (let attempt = 0; attempt < 5; attempt += 1) {
        for (let i = next.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
        const changed = next.some((item, idx) => item.id !== prev[idx].id);
        if (changed) break;
      }
      return next;
    });
  }

  const handleCardPress = contextSafe((el: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      scale: 0.96,
      duration: 0.12,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  const handleCardRelease = contextSafe((el: HTMLElement) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(el, {
      scale: 1,
      duration: 0.35,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
    });
  });

  const currentMood = STATUS_MOODS[statusIdx % STATUS_MOODS.length];

  return (
    <section
      ref={playgroundRef}
      aria-labelledby="mini-playground-heading"
      className="rounded-3xl border border-black/5 bg-[#EFF6FF] p-5 text-[#171717] sm:p-8"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="mini-playground-heading"
              className="font-display text-xl font-bold tracking-tight sm:text-2xl"
            >
              Coba cubit langsung!
            </h2>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#8A2BE2] shadow-2xs">
              Interaktif
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#171717]/70 sm:text-sm">
            Klik kartu untuk ubah ukuran, ganti warna catatan, atau acak susunannya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] shadow-xs transition-colors hover:border-[#8A2BE2]/40 hover:text-[#8A2BE2] active:scale-95"
        >
          <HugeiconsIcon icon={ShuffleIcon} className="size-3.5" />
          <span>Acak Susunan</span>
        </button>
      </div>

      <div className="grid grid-flow-dense grid-cols-2 auto-rows-[116px] gap-3 md:grid-cols-3">
        {cards.map((card) => {
          const isWide = card.colSpan === 2;
          const sizeBadge = (
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-semibold text-[#171717]/65 transition-colors group-hover:bg-[#8A2BE2]/10 group-hover:text-[#8A2BE2]"
            >
              <HugeiconsIcon
                icon={isWide ? ArrowShrink01Icon : ArrowExpand01Icon}
                className="size-2.5"
              />
              {isWide ? "2×1" : "1×1"}
            </span>
          );

          const sharedProps = {
            "data-demo-card": card.id,
            role: "button" as const,
            tabIndex: 0,
            "aria-label": `Ubah ukuran kartu ${card.id} (${isWide ? "2×1 ke 1×1" : "1×1 ke 2×1"})`,
            onClick: () => handleToggleSize(card.id),
            onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleToggleSize(card.id);
              }
            },
            onPointerDown: (e: React.PointerEvent<HTMLElement>) =>
              handleCardPress(e.currentTarget),
            onPointerUp: (e: React.PointerEvent<HTMLElement>) =>
              handleCardRelease(e.currentTarget),
            onPointerLeave: (e: React.PointerEvent<HTMLElement>) =>
              handleCardRelease(e.currentTarget),
          };

          if (card.id === "note") {
            return (
              <article
                key={card.id}
                {...sharedProps}
                style={{ backgroundColor: noteBgHex }}
                className={cn(
                  "group flex cursor-pointer select-none flex-col justify-between rounded-2xl border border-black/8 p-4 shadow-2xs transition-shadow hover:shadow-sm",
                  isWide ? "col-span-2" : "col-span-1",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    {MINI_COLOR_PRESETS.map((preset) => {
                      const active =
                        noteBgHex.toUpperCase() === preset.bgHex.toUpperCase();
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-label={`Pilih warna ${preset.label}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setNoteBgHex(preset.bgHex);
                          }}
                          onPointerDown={(e) => e.stopPropagation()}
                          style={{ backgroundColor: preset.bgHex }}
                          className={cn(
                            "size-3.5 cursor-pointer rounded-full border border-black/20 transition-transform",
                            active && "scale-110 ring-2 ring-[#8A2BE2] ring-offset-1",
                          )}
                        />
                      );
                    })}
                  </div>
                  {sizeBadge}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold leading-snug">
                    Catatan Pastel
                  </p>
                  <p className="truncate text-xs text-[#171717]/70">
                    {isWide
                      ? "Pilih titik warna di atas, lalu klik kartu untuk cubit."
                      : "Klik warna & cubit!"}
                  </p>
                </div>
              </article>
            );
          }

          if (card.id === "github") {
            return (
              <article
                key={card.id}
                {...sharedProps}
                className={cn(
                  "group flex cursor-pointer select-none flex-col justify-between rounded-2xl border border-black/8 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm",
                  isWide ? "col-span-2" : "col-span-1",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-900 text-white shadow-xs">
                    <HugeiconsIcon icon={GithubIcon} className="size-5" />
                  </span>
                  {sizeBadge}
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">GitHub</p>
                    <p className="truncate text-xs text-[#171717]/65">
                      @kamu-dev
                    </p>
                  </div>
                  {isWide ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-zinc-50 px-2.5 py-1 text-[11px] font-medium">
                      Lihat repo
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-3"
                      />
                    </span>
                  ) : null}
                </div>
              </article>
            );
          }

          if (card.id === "instagram") {
            return (
              <article
                key={card.id}
                {...sharedProps}
                className={cn(
                  "group flex cursor-pointer select-none flex-col justify-between rounded-2xl border border-black/8 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm",
                  isWide ? "col-span-2" : "col-span-1",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-xs">
                    <HugeiconsIcon icon={InstagramIcon} className="size-5" />
                  </span>
                  {sizeBadge}
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">Instagram</p>
                    <p className="truncate text-xs text-[#171717]/65">
                      @karya.visual
                    </p>
                  </div>
                  {isWide ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-pink-50 px-2.5 py-1 text-[11px] font-medium">
                      Ikuti
                      <HugeiconsIcon
                        icon={ArrowUpRight01Icon}
                        className="size-3"
                      />
                    </span>
                  ) : null}
                </div>
              </article>
            );
          }

          return (
            <article
              key={card.id}
              {...sharedProps}
              className={cn(
                "group flex cursor-pointer select-none flex-col justify-between rounded-2xl border border-black/8 bg-[#FFF1F2] p-4 shadow-2xs transition-shadow hover:shadow-sm",
                isWide ? "col-span-2" : "col-span-1",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setStatusIdx((prev) => prev + 1);
                  }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-black/10 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#171717] transition-colors hover:border-[#8A2BE2]/40 hover:text-[#8A2BE2]"
                >
                  <HugeiconsIcon
                    icon={SparklesIcon}
                    className="size-3 text-[#8A2BE2]"
                  />
                  <span>Ganti mood</span>
                </button>
                {sizeBadge}
              </div>

              <div className="flex items-baseline gap-2 min-w-0">
                <span className="text-lg leading-none" aria-hidden="true">
                  {currentMood.emoji}
                </span>
                <p className="truncate font-display text-base font-bold sm:text-lg">
                  {currentMood.text}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
