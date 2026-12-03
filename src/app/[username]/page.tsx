import type { Metadata } from "next";
import { getProfileByUsername } from "@/lib/data/profile";
import { isShowcaseProfileId } from "@/lib/data/showcase-profiles";
import { notFound } from "next/navigation";
import { ProfileHeader } from "@/components/profile/profile-header";
import { getBentoItems } from "@/lib/data/bento";
import { createClient } from "@/lib/supabase/server";
import BentoGrid from "@/components/bento/bento-grid";

// Tanpa ini, build gagal: akses data di halaman ini tidak di-cache.
// Catatan: status 404 untuk username yang tidak ada dikirim sebagai 200 karena PPR. Lihat docs/BLUEPRINT.md.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileByUsername(username.toLowerCase());

  if (!profile) {
    return { title: "Profil tidak ditemukan — Bento" };
  }

  const name = profile.display_name || profile.username || "Pengguna";
  const title = `${name} (@${profile.username}) — Bento`;
  const description =
    profile.bio || `Lihat portofolio interaktif ${name} di Bento.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: profile.avatar_url ? [profile.avatar_url] : undefined,
    },
  };
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getProfileByUsername(username.toLowerCase());
  if (profile === null) notFound();

  const isShowcase = isShowcaseProfileId(profile.id);
  let items;
  let isOwner = false;

  if (isShowcase) {
    items = await getBentoItems(profile.id);
  } else {
    const [fetchedItems, supabase] = await Promise.all([
      getBentoItems(profile.id),
      createClient(),
    ]);
    items = fetchedItems;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isOwner = user?.id === profile.id;
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
      <div className="grid gap-10 lg:grid-cols-[320px_1fr] lg:items-start">
        <ProfileHeader profile={profile} initialIsOwner={isOwner} />
        <BentoGrid
          initialItems={items}
          profileId={profile.id}
          initialIsOwner={isOwner}
        />
      </div>
    </main>
  );
}
