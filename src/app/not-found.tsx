import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, DashboardSquare01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { NotFoundArt } from "@/components/not-found/not-found-art";
import { MissingPathHint } from "@/components/not-found/missing-path-hint";

export const metadata: Metadata = {
  title: "Halaman tidak ditemukan — Bento",
  description: "Halaman yang kamu cari tidak ada di grid.",
};

// Root not-found ikut terkirim di setiap halaman (lihat docs Next.js
// not-found.md), jadi file ini tetap Server Component dan island client-nya
// memuat GSAP secara dinamis. Plan: docs/plans/10-not-found-page.md
export default function NotFound() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center gap-10 overflow-hidden px-6 py-16 text-center">
      {/* Tanpa JS: tampilkan art statis (default-nya opacity-0 menunggu GSAP). */}
      <noscript>
        <style>{"[data-nf-art]{opacity:1!important}"}</style>
      </noscript>

      {/* Kanvas titik halus, senada dengan grid editor. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(var(--border)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]"
      />

      <NotFoundArt />

      <div className="flex max-w-md flex-col items-center gap-4">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          Error 404
        </span>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance lg:text-4xl">
          <span className="sr-only">404: </span>
          Ada kotak yang hilang dari grid
        </h1>
        <p className="text-sm leading-relaxed text-balance text-muted-foreground">
          Halaman yang kamu cari tidak ada, sudah dipindah, atau username-nya
          belum diklaim siapa pun.
        </p>
        <MissingPathHint />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <HugeiconsIcon icon={ArrowLeft01Icon} data-icon="inline-start" />
            Kembali ke beranda
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/register">
            <HugeiconsIcon icon={DashboardSquare01Icon} data-icon="inline-start" />
            Buat bento kamu
          </Link>
        </Button>
      </div>
    </main>
  );
}
