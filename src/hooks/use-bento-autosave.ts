"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { syncBentoItems } from "@/app/[username]/actions";
import { useBentoStore } from "@/stores/bento-stores";

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

const AUTOSAVE_DELAY_MS = 2500;

export function useBentoAutosave(enabled: boolean): SaveStatus {
  const items = useBentoStore((state) => state.items);
  const deletedIds = useBentoStore((state) => state.deletedIds);
  const isDirty = useBentoStore((state) => state.isDirty);
  const markSaved = useBentoStore((state) => state.markSaved);

  const [asyncStatus, setAsyncStatus] = useState<"idle" | "saving" | "error">(
    "idle",
  );
  const savingRef = useRef(false);

  useEffect(() => {
    if (!enabled || !isDirty) return;

    const timer = setTimeout(async () => {
      if (savingRef.current) return;
      savingRef.current = true;
      setAsyncStatus("saving");

      try {
        const res = await syncBentoItems(items, deletedIds);
        if (res.ok) {
          markSaved();
          setAsyncStatus("idle");
        } else {
          setAsyncStatus("error");
          toast.error(res.error);
        }
      } catch {
        setAsyncStatus("error");
        toast.error("Gagal menyimpan perubahan ke server.");
      } finally {
        savingRef.current = false;
      }
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [enabled, isDirty, items, deletedIds, markSaved]);

  useEffect(() => {
    if (!enabled || !isDirty) return;

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled, isDirty]);

  if (!enabled) return "idle";
  if (asyncStatus === "saving") return "saving";
  if (asyncStatus === "error" && isDirty) return "error";
  if (isDirty) return "dirty";
  return "saved";
}
