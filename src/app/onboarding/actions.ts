"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isShowcaseUsername } from "@/lib/data/showcase-profiles";
import type { AuthFormState } from "@/types/auth";

const USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;

export async function claimUsername(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();

  if (!USERNAME_PATTERN.test(username)) {
    return {
      error:
        "Username harus 3-32 karakter, hanya huruf kecil, angka, dan underscore.",
      message: null,
    };
  }

  if (isShowcaseUsername(username)) {
    return { error: `Username "${username}" sudah dipakai.`, message: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .update({ username })
    .eq("id", user.id);

  if (error) {
    if (error.code === "23505") {
      return { error: `Username "${username}" sudah dipakai.`, message: null };
    }
    return { error: error.message, message: null };
  }

  redirect(`/${username}`);
}
