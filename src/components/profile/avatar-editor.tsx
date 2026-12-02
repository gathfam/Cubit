"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  ImageUploadIcon,
  Link01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { updateAvatarUrl } from "@/app/[username]/actions";
import {
  IMAGE_ACCEPT_ATTR,
  MAX_IMAGE_BYTES,
  SUPPORTED_IMAGE_FORMATS_LABEL,
  resolveImageUploadMeta,
} from "@/lib/bento/image-upload";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

type AvatarEditorProps = {
  name: string;
  avatar_url: string | null;
};

const AVATAR_MENU_LAYOUT = [
  { key: "upload", x: 4, y: -4, rotate: -7 },
  { key: "url", x: 4, y: 4, rotate: 7 },
] as const;

export function AvatarEditor({ name, avatar_url }: AvatarEditorProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<"closed" | "menu" | "url">("closed");
  const [preview, setPreview] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);
  const urlPanelRef = useRef<HTMLFormElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const isTransitioningRef = useRef(false);

  const showUrl = preview ?? avatar_url;
  const initial = name.trim().charAt(0).toUpperCase();

  const { contextSafe } = useGSAP(
    () => {
      isTransitioningRef.current = false;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (panel === "menu") {
        const actionEls = containerRef.current?.querySelectorAll<HTMLElement>(
          "[data-avatar-action]",
        );
        if (!actionEls || actionEls.length === 0) return;

        if (reduced) {
          actionEls.forEach((el, idx) => {
            const cfg = AVATAR_MENU_LAYOUT[idx];
            if (!cfg) return;
            gsap.set(el, {
              x: cfg.x,
              y: cfg.y,
              rotate: cfg.rotate,
              scale: 1,
              opacity: 1,
            });
          });
          return;
        }

        if (avatarBtnRef.current) {
          gsap.fromTo(
            avatarBtnRef.current,
            { scale: 0.92 },
            {
              scale: 1,
              duration: 0.45,
              ease: "elastic.out(1.1, 0.45)",
              overwrite: "auto",
            },
          );
        }

        actionEls.forEach((el, idx) => {
          const cfg = AVATAR_MENU_LAYOUT[idx];
          if (!cfg) return;
          gsap.fromTo(
            el,
            { x: -34, y: 0, scale: 0.35, rotate: 0, opacity: 0 },
            {
              x: cfg.x,
              y: cfg.y,
              scale: 1,
              rotate: cfg.rotate,
              opacity: 1,
              duration: 0.45,
              delay: idx * 0.055,
              ease: "back.out(2.1)",
              overwrite: "auto",
            },
          );
        });
        return;
      }

      if (panel === "url") {
        if (!urlPanelRef.current) return;
        if (reduced) {
          gsap.set(urlPanelRef.current, { x: 0, scale: 1, opacity: 1 });
          return;
        }
        gsap.fromTo(
          urlPanelRef.current,
          { x: -24, scale: 0.78, opacity: 0 },
          {
            x: 0,
            scale: 1,
            opacity: 1,
            duration: 0.38,
            ease: "back.out(1.7)",
            overwrite: "auto",
          },
        );
      }
    },
    { scope: containerRef, dependencies: [panel] },
  );

  const closeMenu = useCallback(
    (nextPanel: "closed" | "url") => {
      if (isTransitioningRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPanel(nextPanel);
        return;
      }

      const actionEls = containerRef.current?.querySelectorAll<HTMLElement>(
        "[data-avatar-action]",
      );
      if (!actionEls || actionEls.length === 0) {
        setPanel(nextPanel);
        return;
      }

      isTransitioningRef.current = true;
      contextSafe(() => {
        gsap.to(actionEls, {
          x: -28,
          y: 0,
          scale: 0.35,
          rotate: 0,
          opacity: 0,
          duration: 0.2,
          stagger: 0.03,
          ease: "back.in(1.8)",
          overwrite: "auto",
          onComplete: () => {
            isTransitioningRef.current = false;
            setPanel(nextPanel);
          },
        });
      })();
    },
    [contextSafe],
  );

  const closeUrlToMenu = useCallback(() => {
    if (isTransitioningRef.current) return;
    setUrlDraft("");
    setError(null);

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !urlPanelRef.current
    ) {
      setPanel("menu");
      return;
    }

    isTransitioningRef.current = true;
    contextSafe(() => {
      if (!urlPanelRef.current) {
        isTransitioningRef.current = false;
        setPanel("menu");
        return;
      }
      gsap.to(urlPanelRef.current, {
        x: -20,
        scale: 0.78,
        opacity: 0,
        duration: 0.18,
        ease: "back.in(1.6)",
        overwrite: "auto",
        onComplete: () => {
          isTransitioningRef.current = false;
          setPanel("menu");
        },
      });
    })();
  }, [contextSafe]);

  function handleCancelUrl() {
    if (pending) return;
    if (urlDraft.trim().length > 0) {
      setConfirmDiscardOpen(true);
      return;
    }
    closeUrlToMenu();
  }

  useEffect(() => {
    if (panel !== "menu") return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeMenu("closed");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu("closed");
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [panel, closeMenu]);

  useEffect(() => {
    if (!confirmDiscardOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setConfirmDiscardOpen(false);
        requestAnimationFrame(() => urlInputRef.current?.focus());
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [confirmDiscardOpen]);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const meta = resolveImageUploadMeta(file);
    if (!meta) {
      setError(`Format harus ${SUPPORTED_IMAGE_FORMATS_LABEL}`);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Ukuran file maks 2MB");
      return;
    }

    setPending(true);
    setError(null);

    let uploadedPath: string | null = null;
    let supabase: ReturnType<typeof createClient> | null = null;
    try {
      supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("Kamu harus login.");
        return;
      }

      // Segmen pertama wajib user.id; policy Storage membacanya dari situ.
      const path = `${user.id}/${crypto.randomUUID()}.${meta.ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: false, contentType: meta.contentType });

      if (uploadError) {
        setError("Gagal mengunggah gambar");
        return;
      }
      uploadedPath = path;

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(path);

      const result = await updateAvatarUrl(publicUrl);
      if (result.ok) {
        uploadedPath = null;
        setPreview(publicUrl);
        setPanel("closed");
        setUrlDraft("");
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch {
      setError("Terjadi kesalahan. Coba lagi.");
    } finally {
      // Hapus file baru hanya kalau profil tidak jadi memakainya.
      if (uploadedPath && supabase) {
        await supabase.storage
          .from("avatars")
          .remove([uploadedPath])
          .catch(() => {});
      }
      setPending(false);
    }
  }

  async function saveUrl(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const url = urlDraft.trim();
    if (!url) return;
    setPending(true);
    setError(null);

    try {
      const result = await updateAvatarUrl(url);
      if (result.ok) {
        setPreview(url);
        setPanel("closed");
        setUrlDraft("");
        router.refresh();
      } else setError(result.error);
    } catch {
      setError("Terjadi Kesalahan. Coba Lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <div ref={containerRef} className="relative inline-flex items-center">
        <Button
          ref={avatarBtnRef}
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "size-20 rounded-full p-0 transition-shadow disabled:opacity-100",
            panel === "url"
              ? "cursor-default ring-2 ring-primary/40 ring-offset-2"
              : "cursor-pointer hover:ring-2 hover:ring-primary/30 hover:ring-offset-2",
            panel === "menu" && "ring-2 ring-primary/40 ring-offset-2",
            pending && "opacity-60",
          )}
          onClick={() => {
            if (panel === "url") return;
            setError(null);
            if (panel === "menu") {
              closeMenu("closed");
            } else {
              setPanel("menu");
            }
          }}
          disabled={pending || panel === "url"}
          aria-label="Ganti avatar"
          aria-expanded={panel !== "closed"}
        >
          <Avatar className="size-20">
            {showUrl ? <AvatarImage src={showUrl} alt={name} /> : null}
            <AvatarFallback>{initial}</AvatarFallback>
          </Avatar>
        </Button>

        {panel === "menu" && (
          <div
            role="menu"
            aria-label="Opsi ubah foto profil"
            className="absolute top-1/2 left-[calc(100%+10px)] z-30 flex -translate-y-1/2 flex-col items-start gap-2.5"
          >
            <button
              type="button"
              role="menuitem"
              data-avatar-action="0"
              onClick={() => fileInputRef.current?.click()}
              disabled={pending}
              className="inline-flex origin-left cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/25 bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground shadow-md transition-[background-color,border-color,color,box-shadow] hover:bg-primary/90 hover:shadow-lg disabled:pointer-events-none disabled:opacity-50"
            >
              <HugeiconsIcon
                icon={ImageUploadIcon}
                className="size-3.5 shrink-0"
              />
              <span>Unggah foto</span>
            </button>

            <button
              type="button"
              role="menuitem"
              data-avatar-action="1"
              onClick={() => closeMenu("url")}
              disabled={pending}
              className="inline-flex origin-left cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background/95 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-md backdrop-blur-sm transition-[background-color,border-color,color,box-shadow] hover:border-primary/40 hover:bg-primary/5 hover:text-primary hover:shadow-lg disabled:pointer-events-none disabled:opacity-50"
            >
              <HugeiconsIcon icon={Link01Icon} className="size-3.5 shrink-0" />
              <span>Pakai URL</span>
            </button>
          </div>
        )}

        {panel === "url" && (
          <form
            ref={urlPanelRef}
            onSubmit={saveUrl}
            className="absolute top-1/2 left-[calc(100%+10px)] z-30 flex -translate-y-1/2 origin-left flex-col items-start gap-1.5"
          >
            <div className="flex items-center gap-1 rounded-full border border-border bg-background/95 py-1 pr-1 pl-3 shadow-md backdrop-blur-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20">
              <HugeiconsIcon
                icon={Link01Icon}
                className="size-3.5 shrink-0 text-muted-foreground"
              />
              <input
                ref={urlInputRef}
                autoFocus
                type="url"
                value={urlDraft}
                placeholder="https://..."
                disabled={pending}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    handleCancelUrl();
                  }
                }}
                className="w-40 bg-transparent text-xs outline-none placeholder:text-muted-foreground sm:w-48"
              />
              <button
                type="submit"
                aria-label="Simpan URL"
                disabled={pending || !urlDraft.trim()}
                className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-40"
              >
                <HugeiconsIcon icon={Tick02Icon} className="size-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCancelUrl}
              disabled={pending}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background/95 px-3 py-1 text-xs font-medium text-muted-foreground shadow-md backdrop-blur-sm transition-[background-color,border-color,color,box-shadow] hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive hover:shadow-lg disabled:pointer-events-none disabled:opacity-50"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                className="size-3.5 shrink-0"
              />
              <span>Cancel</span>
            </button>
          </form>
        )}
      </div>

      {confirmDiscardOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => {
            setConfirmDiscardOpen(false);
            requestAnimationFrame(() => urlInputRef.current?.focus());
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="discard-avatar-url-title"
            aria-describedby="discard-avatar-url-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl border bg-background p-4 shadow-xl"
          >
            <h2
              id="discard-avatar-url-title"
              className="text-sm font-semibold text-foreground"
            >
              Batalkan ubah URL?
            </h2>
            <p
              id="discard-avatar-url-desc"
              className="mt-1 text-xs text-muted-foreground"
            >
              URL yang sudah kamu isi akan hilang jika dibatalkan.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  requestAnimationFrame(() => urlInputRef.current?.focus());
                }}
              >
                Lanjut edit
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  setConfirmDiscardOpen(false);
                  closeUrlToMenu();
                }}
              >
                Ya, batalkan
              </Button>
            </div>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={IMAGE_ACCEPT_ATTR}
        hidden
        onChange={handleFileChange}
      />

      {pending ? (
        <p className="mt-2 text-xs text-muted-foreground">Menyimpan...</p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
