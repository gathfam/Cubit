import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { connection } from "next/server";

export const metadata: Metadata = { title: "Klaim username — Bento" };

export default function OnboardingPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-muted/30 p-6">
      <div className="w-full max-w-sm">
        <Suspense fallback={<OnboardingSkeleton />}>
          <OnboardingContent />
        </Suspense>
      </div>
    </div>
  );
}

async function OnboardingContent() {
  await connection()
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.username) {
    redirect(`/${profile.username}`);
  }

  const suggested = user.email?.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "") ?? "";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Klaim username kamu</CardTitle>
        <CardDescription>
          Sekali dipilih, ini jadi alamat publik bento kamu.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OnboardingForm suggested={suggested} />
      </CardContent>
    </Card>
  );
}

function OnboardingSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Klaim username kamu</CardTitle>
        <CardDescription>Memuat profil...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-9 w-full animate-pulse rounded-4xl bg-muted" />
      </CardContent>
    </Card>
  );
}
