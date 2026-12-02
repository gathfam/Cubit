"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Profile } from "@/types/bento";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { useBentoStore } from "@/stores/bento-stores";
import { useIsOwner } from "@/hooks/use-is-owner";

import { EditableField } from "@/components/profile/editable-field";
import { AvatarEditor } from "./avatar-editor";

type ProfileHeaderProps = Pick<
  Profile,
  "id" | "username" | "display_name" | "bio" | "avatar_url"
>;

export function ProfileHeader({
  profile,
  initialIsOwner = false,
}: {
  profile: ProfileHeaderProps;
  initialIsOwner?: boolean;
}) {
  const isOwner = useIsOwner(profile.id, initialIsOwner);
  const isVisitorPreview = useBentoStore((state) => state.isVisitorPreview);
  const canEdit = isOwner && !isVisitorPreview;

  const { username, display_name, bio, avatar_url } = profile;

  const name = display_name ?? username ?? "Tanpa nama";
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <header className="flex flex-col items-start gap-4">
      {canEdit ? (
        <AvatarEditor name={name} avatar_url={avatar_url} />
      ) : (
        <Avatar className="size-20">
          {avatar_url ? <AvatarImage src={avatar_url} alt={name} /> : null}
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
      )}
      <div className="flex flex-col gap-1">
        {canEdit ? (
          <EditableField
            field="display_name"
            value={display_name ?? ""}
            maxLength={50}
            placeholder={username ?? "Nama kamu"}
            className="font-heading text-2xl font-semibold
            tracking-tight"
          />
        ) : (
          <h1
            className="font-heading text-2xl font-semibold
         tracking-tight"
          >
            {name}
          </h1>
        )}
        {username ? (
          <p
            className="text-sm
  text-muted-foreground"
          >
            @{username}
          </p>
        ) : null}
      </div>

      {canEdit ? (
        <EditableField
          field="bio"
          value={bio ?? ""}
          maxLength={300}
          placeholder="Tulis bio singkat"
          multiline
          className="text-sm leading-relaxed text-muted-foreground"
        />
      ) : bio ? (
        <p
          className="text-sm leading-relaxed
      text-muted-foreground"
        >
          {bio}
        </p>
      ) : null}

      {canEdit ? (
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">Mode pemilik aktif</p>
          <SignOutButton />
        </div>
      ) : null}
    </header>
  );
}
