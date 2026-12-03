import { Suspense } from "react";
import Link from "next/link";
import {
  LandingCtaAction,
  LandingCtaActionFallback,
  LandingNavAuth,
  LandingNavAuthFallback,
} from "@/components/landing/auth-cta";
import { HeroSection } from "@/components/landing/hero-section";
import { FeatureSlabs } from "@/components/landing/feature-slabs";
import { MiniPlayground } from "@/components/landing/mini-playground";
import { CtaSection } from "@/components/landing/cta-section";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 overflow-x-clip px-4 py-4 sm:gap-4 sm:px-6 sm:py-6">
      <HeroSection
        navAuthSlot={
          <Suspense fallback={<LandingNavAuthFallback />}>
            <LandingNavAuth />
          </Suspense>
        }
      />

      <FeatureSlabs />

      <MiniPlayground />

      <CtaSection
        ctaActionSlot={
          <Suspense fallback={<LandingCtaActionFallback />}>
            <LandingCtaAction />
          </Suspense>
        }
      />

      <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 pb-4 text-xs text-muted-foreground">
        <span>© 2026 Cubit · Bento Portfolio Builder</span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="transition-colors hover:text-foreground">
            Masuk
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            href="/register"
            className="transition-colors hover:text-foreground"
          >
            Daftar
          </Link>
        </div>
      </footer>
    </main>
  );
}
