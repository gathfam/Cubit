"use client";

import { useActionState } from "react";
import { claimUsername } from "@/app/onboarding/actions";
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

export function OnboardingForm({ suggested }: { suggested: string }) {
  const [state, formAction, pending] = useActionState(
    claimUsername,
    initialState,
  );

  return (
    <form action={formAction}>
      <FieldGroup>
        <Field data-invalid={state.error ? true : undefined}>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input
            id="username"
            name="username"
            defaultValue={suggested}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            minLength={3}
            maxLength={32}
            pattern="[a-z0-9_]{3,32}"
            required
          />
          <FieldDescription>
            Ini jadi alamat bento kamu: <code>bento.app/&lt;username&gt;</code>.
            Hanya huruf kecil, angka, dan underscore.
          </FieldDescription>
        </Field>

        <FieldError
          errors={state.error ? [{ message: state.error }] : undefined}
        />

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Menyimpan..." : "Klaim username"}
        </Button>
      </FieldGroup>
    </form>
  );
}
