import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">
          Bento Portfolio Builder
        </h1>
        <p className="max-w-md text-balance text-muted-foreground">
          Susun portofolio interaktifmu dalam grid bento — seret, atur ukuran,
          dan bagikan lewat satu tautan.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/register">Mulai gratis</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/login">Masuk</Link>
        </Button>
      </div>
    </main>
  );
}
