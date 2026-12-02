import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { createClient } from "@/lib/supabase/client";
import { updateAvatarUrl } from "@/app/[username]/actions";

type AvatarEditorProps = {
  name: string;
  avatar_url: string | null;
};

const MAX_SIZE = 2 * 1024 * 1024;
const EXT_BY_TYPE: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

export function AvatarEditor({ name, avatar_url }: AvatarEditorProps) {
  const router = useRouter();
  const [panel, setPanel] = useState<"closed" | "menu" | "url">("closed");
  const [preview, setPreview] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showUrl = preview ?? avatar_url;
  const initial = name.trim().charAt(0).toUpperCase();

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    console.log(e);
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const ext = EXT_BY_TYPE[file.type];
    if (!ext) {
      setError("Format harus PNG, JPG, atau WebP");
      return;
    }
    if (file.size > MAX_SIZE) {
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
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: false });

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
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-20 rounded-full p-0"
        onClick={() => {
          setError(null);
          setPanel("menu");
        }}
        disabled={pending}
        aria-label="Ganti avatar"
        aria-expanded={panel !== "closed"}
      >
        <Avatar className="size-20">
          {showUrl ? <AvatarImage src={showUrl} alt={name} /> : null}
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      </Button>

      {panel === "menu" && (
        <div className="mt-2 flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={pending}
          >
            Unggah foto
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPanel("url")}
            disabled={pending}
          >
            Pakai URL
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPanel("closed")}
            disabled={pending}
          >
            Cancel
          </Button>
        </div>
      )}

      {panel === "url" && (
        <form onSubmit={saveUrl}>
          <input
            autoFocus
            type="url"
            value={urlDraft}
            placeholder="https://..."
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") setPanel("closed");
            }}
            className="mt-2 w-full rounded-md border border-border bg-transparent px-2 py-1 text-sm outline-none focus-visible:border-ring"
          />
        </form>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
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
