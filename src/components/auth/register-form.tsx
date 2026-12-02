"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { AuthFormState } from "@/types/auth";

const initialState: AuthFormState = { error: null, message: null };

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field data-invalid={state.error ? true : undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="kamu@email.com"
            required
          />
        </Field>

        <Field data-invalid={state.error ? true : undefined}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <FieldDescription>Minimal 8 karakter.</FieldDescription>
        </Field>

        {state.message && <FieldDescription>{state.message}</FieldDescription>}

        <FieldError
          errors={state.error ? [{ message: state.error }] : undefined}
        />

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Memproses..." : "Daftar"}
        </Button>

        <FieldDescription>
          Sudah punya akun?{" "}
          <Link href="/login" className="underline underline-offset-4">
            Masuk
          </Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  );
}
