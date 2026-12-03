"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
        className="flex flex-col justify-center gap-3 rounded-3xl border border-black/5 bg-[#ECFDF5] p-7 text-[#171717] sm:p-10"
      >
        <h2 className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
          Punya link sendiri dalam 1 menit.
        </h2>
        <p className="max-w-lg text-sm leading-relaxed text-[#171717]/75 sm:text-base">
          Klaim username unikmu sekarang, susun kartu sesukamu, dan bagikan
          halaman profil yang rapi di desktop maupun HP.
        </p>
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
