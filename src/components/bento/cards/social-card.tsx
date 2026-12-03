"use client";

import { useState } from "react";
import { SocialContent, SocialPlatform } from "@/types/bento";
import { cn } from "@/lib/utils";
import { useBentoStore } from "@/stores/bento-stores";
import { fetchLinkMetadata } from "@/app/[username]/actions";
import { CONTENT_LIMITS, normalizeHttpUrl } from "@/lib/bento/sanitize";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  GithubIcon,
  InstagramIcon,
  Link01Icon,
  Linkedin02Icon,
  NewTwitterIcon,
  PencilEdit02Icon,
  Tick02Icon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons";

interface PlatformMeta {
  label: string;
  icon: typeof GithubIcon;
  badgeClass: string;
  softBgClass: string;
}

const PLATFORM_META: Record<SocialPlatform, PlatformMeta> = {
  github: {
    label: "GitHub",
    icon: GithubIcon,
    badgeClass: "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900",
    softBgClass: "bg-zinc-50 dark:bg-zinc-900/40",
  },
  linkedin: {
    label: "LinkedIn",
    icon: Linkedin02Icon,
    badgeClass: "bg-[#0A66C2] text-white",
    softBgClass: "bg-[#0A66C2]/5",
  },
  instagram: {
    label: "Instagram",
    icon: InstagramIcon,
    badgeClass:
      "bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white",
    softBgClass: "bg-pink-500/5",
  },
  twitter: {
    label: "X / Twitter",
    icon: NewTwitterIcon,
    badgeClass: "bg-black text-white",
    softBgClass: "bg-zinc-500/5",
  },
  youtube: {
    label: "YouTube",
    icon: YoutubeIcon,
    badgeClass: "bg-[#FF0000] text-white",
    softBgClass: "bg-[#FF0000]/5",
  },
  custom: {
    label: "Link",
    icon: Link01Icon,
    badgeClass: "bg-muted text-foreground border",
    softBgClass: "bg-primary/5",
  },
};

const PLATFORM_DOMAINS: Array<[SocialPlatform, string[]]> = [
  ["github", ["github.com"]],
  ["linkedin", ["linkedin.com"]],
  ["instagram", ["instagram.com"]],
  ["twitter", ["twitter.com", "x.com"]],
  ["youtube", ["youtube.com", "youtu.be"]],
];

function getHostname(url: string): string {
  const normalized = normalizeHttpUrl(url);
  if (!normalized) return "";
  return new URL(normalized).hostname.toLowerCase().replace(/^www\./, "");
}

/** Cocokkan domain persis atau subdomainnya (bukan substring: netflix.com ≠ x.com). */
function detectPlatform(url: string): SocialPlatform {
  const host = getHostname(url);
  if (!host) return "custom";
  for (const [platform, domains] of PLATFORM_DOMAINS) {
    if (domains.some((d) => host === d || host.endsWith(`.${d}`))) {
      return platform;
    }
  }
  return "custom";
}

function LinkBadgeIcon({
  meta,
  faviconUrl,
  isWebLink,
  sizeClass,
  iconClass,
}: {
  meta: PlatformMeta;
  faviconUrl?: string;
  isWebLink: boolean;
  sizeClass: string;
  iconClass: string;
}) {
  const [failed, setFailed] = useState(false);

  if (isWebLink && faviconUrl && !failed) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center overflow-hidden border bg-white shadow-xs",
          sizeClass,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={faviconUrl}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className={cn("object-contain", iconClass)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center shadow-xs",
        sizeClass,
        meta.badgeClass,
      )}
    >
      <HugeiconsIcon icon={meta.icon} className={iconClass} />
    </div>
  );
}

interface SocialCardProps {
  itemId: string;
  content: SocialContent;
  col_span: 1 | 2;
  row_span: 1 | 2;
  isOwner: boolean;
}

export function SocialCard({
  itemId,
  content,
  col_span,
  row_span,
  isOwner,
}: SocialCardProps) {
  const updateItemContent = useBentoStore((state) => state.updateItemContent);
  const [isEditing, setIsEditing] = useState(!content.url);
  const [fetchingMeta, setFetchingMeta] = useState(false);

  const meta = PLATFORM_META[content.platform] ?? PLATFORM_META.custom;
  const isWebLink = content.platform === "custom";
  const hostname = getHostname(content.url);
  const href = normalizeHttpUrl(content.url);

  const title =
    content.custom_title ||
    (isWebLink ? content.site_title || hostname || meta.label : meta.label);

  const subtitle = isWebLink
    ? content.site_description || hostname || "Belum ada URL"
    : content.username
      ? `@${content.username.replace(/^@/, "")}`
      : content.url || "Belum ada URL";

  function handleUrlChange(nextUrl: string) {
    const detected = detectPlatform(nextUrl);
    updateItemContent(itemId, {
      url: nextUrl,
      platform: nextUrl.trim() ? detected : content.platform,
    });
  }

  async function handleFetchWebMeta(targetUrl: string) {
    const trimmed = targetUrl.trim();
    if (!trimmed || detectPlatform(trimmed) !== "custom") return;

    setFetchingMeta(true);
    try {
      const res = await fetchLinkMetadata(trimmed);
      // Kalau URL sudah diganti selama fetch berjalan, hasil ini basi.
      const latest = useBentoStore
        .getState()
        .items.find((i) => i.id === itemId);
      if (
        res.ok &&
        latest?.type === "social" &&
        latest.content.url.trim() === trimmed
      ) {
        updateItemContent(itemId, {
          platform: "custom",
          url: res.data.url,
          site_title: res.data.title,
          site_description: res.data.description,
          favicon_url: res.data.faviconUrl,
        });
      }
    } finally {
      setFetchingMeta(false);
    }
  }

  if (isOwner && isEditing) {
    return (
      <div className="flex h-full flex-col justify-between gap-2 overflow-hidden rounded-2xl p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Edit Link
          </span>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={async () => {
              if (isWebLink && content.url && !content.favicon_url) {
                await handleFetchWebMeta(content.url);
              }
              setIsEditing(false);
            }}
            aria-label="Selesai edit link"
            className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground"
          >
            <HugeiconsIcon icon={Tick02Icon} className="size-3" />
            OK
          </button>
        </div>

        <div
          className="flex flex-col gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="flex gap-1">
            <input
              type="url"
              value={content.url}
              maxLength={CONTENT_LIMITS.url}
              onChange={(e) => handleUrlChange(e.target.value)}
              onBlur={(e) => handleFetchWebMeta(e.target.value)}
              placeholder="https://website-kamu.com"
              className="min-w-0 flex-1 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
            />
            {isWebLink && content.url ? (
              <button
                type="button"
                disabled={fetchingMeta}
                onClick={() => handleFetchWebMeta(content.url)}
                className="shrink-0 rounded-lg border px-2 py-1 text-[11px] font-medium hover:bg-muted disabled:opacity-50"
              >
                {fetchingMeta ? "..." : "Ambil"}
              </button>
            ) : null}
          </div>

          {isWebLink ? (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={content.custom_title ?? content.site_title ?? ""}
                maxLength={CONTENT_LIMITS.custom_title}
                onChange={(e) =>
                  updateItemContent(itemId, {
                    custom_title: e.target.value,
                  })
                }
                placeholder="Judul website"
                className="w-1/2 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
              />
              <input
                type="text"
                value={content.site_description ?? ""}
                maxLength={CONTENT_LIMITS.site_description}
                onChange={(e) =>
                  updateItemContent(itemId, {
                    site_description: e.target.value,
                  })
                }
                placeholder="Deskripsi singkat"
                className="w-1/2 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
              />
            </div>
          ) : (
            <div className="flex gap-1.5">
              <input
                type="text"
                value={content.username}
                maxLength={CONTENT_LIMITS.social_username}
                onChange={(e) =>
                  updateItemContent(itemId, {
                    username: e.target.value,
                  })
                }
                placeholder="@username"
                className="w-1/2 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
              />
              <input
                type="text"
                value={content.custom_title ?? ""}
                maxLength={CONTENT_LIMITS.custom_title}
                onChange={(e) =>
                  updateItemContent(itemId, {
                    custom_title: e.target.value,
                  })
                }
                placeholder="Judul (opsional)"
                className="w-1/2 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus:border-primary"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  const sizeKey = `${col_span}x${row_span}` as const;

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden rounded-2xl p-4 transition-colors",
        sizeKey === "2x2" && meta.softBgClass,
      )}
    >
      {isOwner ? (
        <button
          type="button"
          aria-label="Edit link"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsEditing(true);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-2.5 right-2.5 z-10 rounded-full border bg-background/90 p-1.5 text-muted-foreground opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-within:opacity-100 hover:text-foreground"
        >
          <HugeiconsIcon icon={PencilEdit02Icon} className="size-3.5" />
        </button>
      ) : null}

      <a
        href={href || "#"}
        draggable={false}
        onDragStart={(e) => {
          if (isOwner) e.preventDefault();
        }}
        target={href ? "_blank" : undefined}
        rel={href ? "noopener noreferrer" : undefined}
        className="flex h-full w-full flex-col justify-between"
      >
        {sizeKey === "1x1" ? (
          <div className="relative flex h-full w-full items-center justify-center">
            <LinkBadgeIcon
              meta={meta}
              faviconUrl={content.favicon_url}
              isWebLink={isWebLink}
              sizeClass="size-12 rounded-2xl"
              iconClass="size-6"
            />
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              className="absolute right-0 bottom-0 size-4 text-muted-foreground/70"
            />
          </div>
        ) : sizeKey === "2x1" ? (
          <div className="flex h-full items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <LinkBadgeIcon
                meta={meta}
                faviconUrl={content.favicon_url}
                isWebLink={isWebLink}
                sizeClass="size-11 rounded-xl"
                iconClass="size-5"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {subtitle}
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
              Buka
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </span>
          </div>
        ) : sizeKey === "1x2" ? (
          <>
            <div className="flex flex-col gap-2.5">
              <LinkBadgeIcon
                meta={meta}
                faviconUrl={content.favicon_url}
                isWebLink={isWebLink}
                sizeClass="size-11 rounded-xl"
                iconClass="size-5"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{title}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {subtitle}
                </p>
              </div>
            </div>
            <span className="inline-flex w-full items-center justify-center gap-1 rounded-full border bg-background px-3 py-1.5 text-xs font-medium">
              Kunjungi
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </span>
          </>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <LinkBadgeIcon
                meta={meta}
                faviconUrl={content.favicon_url}
                isWebLink={isWebLink}
                sizeClass="size-14 rounded-2xl"
                iconClass="size-7"
              />
              <span className="inline-flex items-center gap-1 rounded-full bg-background/80 px-3 py-1 text-xs font-medium shadow-xs">
                {isWebLink ? hostname || "Website" : meta.label}
              </span>
            </div>
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold">{title}</p>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {subtitle}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground">
                Kunjungi
                <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
              </span>
            </div>
          </>
        )}
      </a>
    </div>
  );
}
