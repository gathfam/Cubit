"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { syncBentoItems } from "@/app/[username]/actions";
import { useBentoStore } from "@/stores/bento-stores";

export type SaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

const AUTOSAVE_DELAY_MS = 2500;

export function useBentoAutosave(enabled: boolean): SaveStatus {
  const isDirty = useBentoStore((state) => state.isDirty);
  const revision = useBentoStore((state) => state.revision);
  const markSaved = useBentoStore((state) => state.markSaved);

  const [phase, setPhase] = useState<"idle" | "saving" | "error">("idle");
  // Revisi yang terakhir gagal disimpan: jangan retry otomatis sampai ada edit baru.
  const failedRevisionRef = useRef<number | null>(null);

  useEffect(() => {
    // Saat menyimpan tidak ada timer baru. Begitu phase kembali ke idle, effect
    // ini jalan lagi dan menjadwalkan simpan untuk edit yang masuk selama itu.
    if (!enabled || !isDirty || phase === "saving") return;
    if (phase === "error" && failedRevisionRef.current === revision) return;

    const timer = setTimeout(async () => {
      // Snapshot terbaru, bukan nilai closure dari render sebelumnya.
      const snapshot = useBentoStore.getState();
      const sentRevision = snapshot.revision;
      const sentDeletedIds = snapshot.deletedIds;
      setPhase("saving");

      try {
        const res = await syncBentoItems(snapshot.items, sentDeletedIds);
        if (res.ok) {
          markSaved(sentRevision, sentDeletedIds);
          failedRevisionRef.current = null;
          setPhase("idle");
        } else {
          failedRevisionRef.current = sentRevision;
          setPhase("error");
          toast.error(res.error);
        }
      } catch {
        failedRevisionRef.current = sentRevision;
        setPhase("error");
        toast.error("Gagal menyimpan perubahan ke server.");
      }
    }, AUTOSAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [enabled, isDirty, revision, phase, markSaved]);

  useEffect(() => {
    if (!enabled || !isDirty) return;

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled, isDirty]);

  if (!enabled) return "idle";
  if (phase === "saving") return "saving";
  if (phase === "error" && isDirty) return "error";
  if (isDirty) return "dirty";
  return "saved";
}
