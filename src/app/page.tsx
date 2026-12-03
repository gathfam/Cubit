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
import { ShowcaseSection } from "@/components/landing/showcase-section";
import { CtaSection } from "@/components/landing/cta-section";

export default function Home() {
  return (
    <main className="flex w-full flex-1 flex-col gap-3 overflow-x-clip px-3 py-3 sm:gap-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <HeroSection
        navAuthSlot={
          <Suspense fallback={<LandingNavAuthFallback />}>
            <LandingNavAuth />
          </Suspense>
        }
      />

      <FeatureSlabs />

      <MiniPlayground />

      <ShowcaseSection />

      <CtaSection
        ctaActionSlot={
          <Suspense fallback={<LandingCtaActionFallback />}>
            <LandingCtaAction />
          </Suspense>
        }
      />

      <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 pb-4 text-xs text-muted-foreground">
        <span>© 2026 Cubit · Portfolio Builder</span>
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
