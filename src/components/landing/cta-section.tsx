"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link01Icon } from "@hugeicons/core-free-icons";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CLAIM_USERNAMES = [
  "username",
  "nadiakarya",
  "rakadev",
  "dimaslens",
  "sarasdesain",
  "aryakode",
  "bintangmusik",
  "namamu",
] as const;

const REEL_USERNAMES = [...CLAIM_USERNAMES, CLAIM_USERNAMES[0]] as const;

export function CtaSection({
  ctaActionSlot,
}: {
  ctaActionSlot: React.ReactNode;
}) {
  const ctaRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (!ctaRef.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: ctaRef.current,
            start: "top 88%",
            once: true,
          },
        });

        tl.from("[data-cta-block]", {
          y: 22,
          opacity: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });

        const totalSteps = CLAIM_USERNAMES.length;
        const totalItems = REEL_USERNAMES.length;
        const reelTl = gsap.timeline({ repeat: -1 });
        gsap.set("[data-username-track]", { yPercent: 0 });
        for (let i = 1; i <= totalSteps; i += 1) {
          reelTl.to(
            "[data-username-track]",
            {
              yPercent: -(i / totalItems) * 100,
              duration: 0.45,
              ease: "power3.inOut",
            },
            "+=1.45",
          );
        }
      });
    },
    { scope: ctaRef },
  );

  return (
    <section
      ref={ctaRef}
      className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-[1fr_auto] md:items-stretch"
    >
      <div
        data-cta-block
        className="flex flex-col justify-center gap-4 rounded-3xl border border-black/5 bg-[#ECFDF5] p-7 text-[#171717] sm:p-10"
      >
        <h2 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Punya link sendiri dalam 1 menit.
        </h2>
        <p className="max-w-lg text-sm leading-relaxed text-[#171717]/75 sm:text-base">
          Klaim username unikmu sekarang, susun kartu sesukamu, dan bagikan
          halaman profil yang rapi di desktop maupun HP.
        </p>
        <div className="mt-1 inline-flex w-fit max-w-full items-center gap-2.5 rounded-2xl border border-black/8 bg-white px-4 py-2.5 shadow-2xs">
          <span
            aria-hidden="true"
            className="grid size-7 shrink-0 place-items-center rounded-xl bg-[#F3E8FF] text-[#8A2BE2]"
          >
            <HugeiconsIcon icon={Link01Icon} className="size-4" />
          </span>
          <div className="flex min-w-0 items-center font-mono text-sm font-medium sm:text-base">
            <span className="sr-only">cubit.app/username</span>
            <span aria-hidden="true" className="text-[#171717]/45">
              cubit.app
            </span>
            <span aria-hidden="true" className="font-semibold text-[#8A2BE2]">
              /
            </span>
            <span
              aria-hidden="true"
              className="relative inline-block h-6 overflow-hidden"
            >
              <span
                data-username-track
                className="flex flex-col font-semibold text-[#8A2BE2] will-change-transform"
              >
                {REEL_USERNAMES.map((handle, idx) => (
                  <span
                    key={`${handle}-${idx}`}
                    className="flex h-6 items-center whitespace-nowrap"
                  >
                    {handle}
                  </span>
                ))}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div
        data-cta-block
        className="flex flex-col items-center justify-center rounded-3xl border border-black/5 bg-white/85 px-8 py-6 md:px-10"
      >
        {ctaActionSlot}
      </div>
    </section>
  );
}
