import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons";

type LandingAuthState =
  | { status: "guest" }
  | { status: "onboarding" }
  | { status: "ready"; username: string };

async function resolveLandingAuth(): Promise<LandingAuthState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { status: "guest" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.username) {
    return { status: "ready", username: profile.username };
  }

  return { status: "onboarding" };
}

export async function LandingNavAuth() {
  const auth = await resolveLandingAuth();

  if (auth.status === "ready") {
    return (
      <Link
        href={`/${auth.username}`}
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8A2BE2] px-4 text-xs font-semibold text-white shadow-xs transition-[background-color,transform] duration-150 ease-out hover:bg-[#7622C7] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none sm:text-sm"
      >
        <span>Buka Playground</span>
        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
      </Link>
    );
  }

  if (auth.status === "onboarding") {
    return (
      <Link
        href="/onboarding"
        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8A2BE2] px-4 text-xs font-semibold text-white shadow-xs transition-[background-color,transform] duration-150 ease-out hover:bg-[#7622C7] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none sm:text-sm"
      >
        <span>Klaim Username</span>
        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        href="/login"
        className="inline-flex h-9 items-center rounded-full px-3 text-xs font-semibold text-[#171717]/80 transition-[background-color,color,transform] duration-150 ease-out hover:bg-white/70 hover:text-[#171717] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none sm:px-3.5 sm:text-sm"
      >
        Masuk
      </Link>
      <Link
        href="/register"
        className="inline-flex h-9 items-center gap-1 rounded-full bg-[#8A2BE2] px-4 text-xs font-semibold text-white shadow-xs transition-[background-color,transform] duration-150 ease-out hover:bg-[#7622C7] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2] motion-reduce:transition-none sm:text-sm"
      >
        <span>Mulai Gratis</span>
        <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" />
      </Link>
    </div>
  );
}

export function LandingNavAuthFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-9 items-center gap-2"
    >
      <span className="h-9 w-28 animate-pulse rounded-full bg-[#8A2BE2]/15" />
    </div>
  );
}

const SCALLOPED_BADGE_PATH =
  "M182.0,100.0 Q200.5,126.9 171.0,141.0 Q173.5,173.5 141.0,171.0 Q126.9,200.5 100.0,182.0 Q73.1,200.5 59.0,171.0 Q26.5,173.5 29.0,141.0 Q-0.5,126.9 18.0,100.0 Q-0.5,73.1 29.0,59.0 Q26.5,26.5 59.0,29.0 Q73.1,-0.5 100.0,18.0 Q126.9,-0.5 141.0,29.0 Q173.5,26.5 171.0,59.0 Q200.5,73.1 182.0,100.0 Z";

function ScallopedCtaBadge({
  href,
  lines,
  ariaLabel,
}: {
  href: string;
  lines: [string, string];
  ariaLabel: string;
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className="group relative inline-flex size-44 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A2BE2] sm:size-48"
    >
      <svg
        viewBox="-4 -4 208 208"
        aria-hidden="true"
        className="absolute inset-0 size-full drop-shadow-sm transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-12 group-active:scale-95 motion-reduce:transition-none"
      >
        <path
          d={SCALLOPED_BADGE_PATH}
          className="fill-[#8A2BE2] transition-colors duration-200 group-hover:fill-[#7622C7]"
        />
      </svg>
      <span className="relative z-10 flex flex-col items-center justify-center text-center font-display text-xl leading-tight font-bold text-white sm:text-2xl">
        <span>{lines[0]}</span>
        <span className="inline-flex items-center gap-1">
          <span>{lines[1]}</span>
          <HugeiconsIcon
            icon={ArrowUpRight01Icon}
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
          />
        </span>
      </span>
    </Link>
  );
}

export async function LandingCtaAction() {
  const auth = await resolveLandingAuth();

  if (auth.status === "ready") {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <ScallopedCtaBadge
          href={`/${auth.username}`}
          lines={["Buka", "Playground"]}
          ariaLabel={`Buka playground @${auth.username}`}
        />
        <span className="text-xs font-medium text-muted-foreground">
          Masuk sebagai @{auth.username}
        </span>
      </div>
    );
  }

  if (auth.status === "onboarding") {
    return (
      <div className="flex flex-col items-center gap-2.5">
        <ScallopedCtaBadge
          href="/onboarding"
          lines={["Klaim", "Username"]}
          ariaLabel="Klaim username unikmu"
        />
        <span className="text-xs font-medium text-muted-foreground">
          Satu langkah lagi menuju grid-mu
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2.5">
      <ScallopedCtaBadge
        href="/register"
        lines={["Mulai", "Gratis"]}
        ariaLabel="Daftar dan mulai gratis di Cubit"
      />
      <p className="text-xs text-muted-foreground">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="rounded-sm font-semibold text-[#8A2BE2] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A2BE2]"
        >
          Masuk
        </Link>
      </p>
    </div>
  );
}

export function LandingCtaActionFallback() {
  return (
    <div className="flex flex-col items-center gap-2.5" aria-hidden="true">
      <div className="size-44 animate-pulse rounded-full bg-[#8A2BE2]/15 sm:size-48" />
      <span className="h-4 w-32 animate-pulse rounded-full bg-muted" />
    </div>
  );
}
