"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

const USERNAME_PATTERN = /^[a-z0-9_]{3,32}$/;
const RESERVED = new Set(["login", "register", "onboarding"]);

const noopSubscribe = () => () => {};

function readPath(): string {
  try {
    return decodeURIComponent(window.location.pathname);
  } catch {
    return window.location.pathname;
  }
}

/**
 * not-found tidak menerima params, jadi path dibaca di client.
 * Server snapshot = null, sehingga markup server & hidrasi pertama identik.
 */
export function MissingPathHint() {
  const path = useSyncExternalStore(noopSubscribe, readPath, () => null);
  if (!path || path === "/") return null;

  const segments = path.split("/").filter(Boolean);
  const candidate = segments.length === 1 ? segments[0].toLowerCase() : null;
  const isClaimable =
    candidate !== null &&
    USERNAME_PATTERN.test(candidate) &&
    !RESERVED.has(candidate);

  const shown = path.length > 42 ? `${path.slice(0, 40)}…` : path;

  return (
    <div className="flex flex-col items-center gap-2">
      <code className="max-w-full truncate rounded-full border bg-muted/60 px-3 py-1 font-mono text-xs text-muted-foreground">
        {shown}
      </code>
      {isClaimable ? (
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">@{candidate}</span>{" "}
          belum dipakai siapa pun.{" "}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Klaim sebelum keduluan
          </Link>
        </p>
      ) : null}
    </div>
  );
}
