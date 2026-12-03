"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function PinchedDragCard({
  width,
  height,
  snapKey,
  children,
}: {
  width?: number;
  height?: number;
  snapKey?: string | null;
  children: React.ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prevSnapKeyRef = useRef(snapKey);

  useGSAP(
    () => {
      if (!cardRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        cardRef.current,
        { scaleX: 0.86, scaleY: 0.9, rotate: -4 },
        {
          scaleX: 1.02,
          scaleY: 1.02,
          rotate: 2,
          duration: 0.65,
          ease: "elastic.out(1.2, 0.38)",
          overwrite: "auto",
        },
      );
    },
    { scope: cardRef },
  );

  useGSAP(
    () => {
      if (!cardRef.current || prevSnapKeyRef.current === snapKey) return;
      prevSnapKeyRef.current = snapKey;
      if (!snapKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.fromTo(
        cardRef.current,
        { scale: 0.95 },
        {
          scale: 1.02,
          duration: 0.38,
          ease: "elastic.out(1, 0.45)",
          overwrite: "auto",
        },
      );
    },
    { scope: cardRef, dependencies: [snapKey] },
  );

  return (
    <div
      ref={cardRef}
      style={width && height ? { width, height } : undefined}
      className="pointer-events-none h-full w-full overflow-hidden rounded-2xl border bg-card opacity-95 shadow-2xl ring-2 ring-primary/50"
    >
      {children}
    </div>
  );
}
