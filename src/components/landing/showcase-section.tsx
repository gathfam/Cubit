"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SHOWCASE_ENTRIES } from "@/lib/data/showcase-profiles";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ShowcaseSection() {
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

        tl.from("[data-showcase-card]", {
          y: 22,
          opacity: 0,
          duration: 0.48,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="showcase-heading"
      className="rounded-3xl border border-black/5 bg-[#FFF1F2] p-5 text-[#171717] sm:p-8"
    >
      <div className="mb-5 flex flex-col gap-1">
        <h2
          id="showcase-heading"
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
        >
          Contoh halaman yang sudah jadi
        </h2>
        <p className="max-w-prose text-sm leading-relaxed text-[#171717]/70">
          Klik salah satu profil di bawah untuk membuka halaman aslinya.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {SHOWCASE_ENTRIES.map((entry) => {
          const name =
            entry.profile.display_name ?? entry.profile.username ?? "Pengguna";
          const username = entry.profile.username ?? "";

          return (
            <Link
              key={entry.profile.id}
              href={`/${username}`}
              data-showcase-card
              className="group flex flex-col overflow-hidden rounded-2xl border border-black/8 bg-white shadow-2xs transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-[#8A2BE2]/35 hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none"
            >
              <div className="overflow-hidden bg-[#FCFCFD]">
                <Image
                  src={entry.screenshotSrc}
                  alt={`Tangkapan layar halaman ${name}`}
                  width={1060}
                  height={480}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="block h-auto w-full transition-transform duration-200 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-black/8 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#171717]">
                    {name}
                  </p>
                  <p className="truncate text-xs text-[#171717]/60">
                    {entry.role} <span aria-hidden="true">·</span>{" "}
                    <span className="font-mono text-[#8A2BE2]">
                      /{username}
                    </span>
                  </p>
                </div>

                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-black/8 bg-[#FCFCFD] text-[#171717]/65 transition-colors duration-150 group-hover:border-[#8A2BE2]/30 group-hover:bg-[#F3E8FF] group-hover:text-[#8A2BE2] motion-reduce:transition-none">
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
