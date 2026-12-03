"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SHOWCASE_ENTRIES } from "@/lib/data/showcase-profiles";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
          const initial = name.trim().charAt(0).toUpperCase();
          const username = entry.profile.username ?? "";

          return (
            <Link
              key={entry.profile.id}
              href={`/${username}`}
              data-showcase-card
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-black/8 bg-white p-4 shadow-2xs transition-[transform,box-shadow,border-color] duration-150 ease-out hover:-translate-y-0.5 hover:border-[#8A2BE2]/35 hover:shadow-md active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10 border border-black/8">
                    {entry.profile.avatar_url ? (
                      <AvatarImage src={entry.profile.avatar_url} alt={name} />
                    ) : null}
                    <AvatarFallback>{initial}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171717]">
                      {name}
                    </p>
                    <p className="truncate text-xs text-[#171717]/60">
                      {entry.role}
                    </p>
                  </div>
                </div>

                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-black/8 bg-[#FCFCFD] text-[#171717]/65 transition-colors group-hover:border-[#8A2BE2]/30 group-hover:bg-[#F3E8FF] group-hover:text-[#8A2BE2]">
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                  />
                </span>
              </div>

              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-black/8 bg-[#FCFCFD]">
                <Image
                  src={entry.screenshotSrc}
                  alt={`Tangkapan layar halaman ${name}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="line-clamp-2 text-xs leading-relaxed text-[#171717]/75">
                  {entry.profile.bio}
                </p>
                <span className="font-mono text-[11px] font-medium text-[#8A2BE2]">
                  /{username}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
