import type { BentoItem, Profile } from "@/types/bento";

export interface ShowcaseEntry {
  profile: Profile;
  role: string;
  accentHex: string;
  screenshotSrc: string;
  items: BentoItem[];
}

function makeAvatarDataUri(
  initials: string,
  bgHex: string,
  fgHex: string,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="${bgHex}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${fgHex}" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="700">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const SHOWCASE_TIMESTAMP = "2026-12-04T00:00:00.000Z";

export const SHOWCASE_ENTRIES: readonly ShowcaseEntry[] = [
  {
    role: "UI/UX Designer",
    accentHex: "#8A2BE2",
    screenshotSrc: "/showcase/nadiakarya.png",
    profile: {
      id: "showcase-nadiakarya",
      username: "nadiakarya",
      display_name: "Nadia Kusuma",
      bio: "Merancang antarmuka web dan ilustrasi produk digital dari Bandung.",
      avatar_url: makeAvatarDataUri("NK", "#8A2BE2", "#FFFFFF"),
      theme: "light",
      created_at: SHOWCASE_TIMESTAMP,
      updated_at: SHOWCASE_TIMESTAMP,
    },
    items: [
      {
        id: "nadia-intro",
        user_id: "showcase-nadiakarya",
        type: "text",
        position_order: 0,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Halo, aku Nadia",
          body: "Merancang antarmuka web yang tenang, rapi, dan mudah dipakai.",
          bg_color: "#F3E8FF",
          grid_x: 0,
          grid_y: 0,
        },
      },
      {
        id: "nadia-ig",
        user_id: "showcase-nadiakarya",
        type: "social",
        position_order: 2,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "instagram",
          url: "https://instagram.com",
          username: "nadiakarya.ui",
          grid_x: 2,
          grid_y: 0,
        },
      },
      {
        id: "nadia-li",
        user_id: "showcase-nadiakarya",
        type: "social",
        position_order: 3,
        col_span: 1,
        row_span: 2,
        content: {
          platform: "linkedin",
          url: "https://linkedin.com",
          username: "nadiakusuma",
          grid_x: 3,
          grid_y: 0,
        },
      },
      {
        id: "nadia-web",
        user_id: "showcase-nadiakarya",
        type: "social",
        position_order: 4,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "custom",
          url: "https://dribbble.com",
          username: "",
          custom_title: "Studi Kasus",
          site_description: "Koleksi proyek UI/UX",
          grid_x: 0,
          grid_y: 1,
        },
      },
      {
        id: "nadia-status",
        user_id: "showcase-nadiakarya",
        type: "text",
        position_order: 5,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Tersedia untuk kolaborasi",
          body: "Terbuka untuk proyek desain produk Q1.",
          bg_color: "#FFF1F2",
          grid_x: 1,
          grid_y: 1,
        },
      },
      {
        id: "nadia-yt",
        user_id: "showcase-nadiakarya",
        type: "social",
        position_order: 8,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "youtube",
          url: "https://youtube.com",
          username: "nadiakarya",
          grid_x: 0,
          grid_y: 2,
        },
      },
      {
        id: "nadia-process",
        user_id: "showcase-nadiakarya",
        type: "text",
        position_order: 9,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Proses Desain",
          body: "Riset cepat, prototipe interaktif, lalu handoff yang bersih.",
          bg_color: "#ECFDF5",
          grid_x: 1,
          grid_y: 2,
        },
      },
      {
        id: "nadia-x",
        user_id: "showcase-nadiakarya",
        type: "social",
        position_order: 11,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "twitter",
          url: "https://x.com",
          username: "nadiakarya",
          grid_x: 3,
          grid_y: 2,
        },
      },
    ],
  },
  {
    role: "Frontend Engineer",
    accentHex: "#0A66C2",
    screenshotSrc: "/showcase/rakadev.png",
    profile: {
      id: "showcase-rakadev",
      username: "rakadev",
      display_name: "Raka Pratama",
      bio: "Fokus di Next.js, TypeScript, dan interaksi web yang responsif.",
      avatar_url: makeAvatarDataUri("RP", "#18181B", "#FFFFFF"),
      theme: "light",
      created_at: SHOWCASE_TIMESTAMP,
      updated_at: SHOWCASE_TIMESTAMP,
    },
    items: [
      {
        id: "raka-gh",
        user_id: "showcase-rakadev",
        type: "social",
        position_order: 0,
        col_span: 2,
        row_span: 1,
        content: {
          platform: "github",
          url: "https://github.com",
          username: "rakadev",
          grid_x: 0,
          grid_y: 0,
        },
      },
      {
        id: "raka-x",
        user_id: "showcase-rakadev",
        type: "social",
        position_order: 2,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "twitter",
          url: "https://x.com",
          username: "rakapratama_id",
          grid_x: 2,
          grid_y: 0,
        },
      },
      {
        id: "raka-stack",
        user_id: "showcase-rakadev",
        type: "text",
        position_order: 3,
        col_span: 1,
        row_span: 2,
        content: {
          title: "Tech Stack",
          body: "Next.js, TypeScript, Tailwind CSS, GSAP, dan PostgreSQL.",
          bg_color: "#EFF6FF",
          grid_x: 3,
          grid_y: 0,
        },
      },
      {
        id: "raka-li",
        user_id: "showcase-rakadev",
        type: "social",
        position_order: 4,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "linkedin",
          url: "https://linkedin.com",
          username: "raka-pratama",
          grid_x: 0,
          grid_y: 1,
        },
      },
      {
        id: "raka-note",
        user_id: "showcase-rakadev",
        type: "text",
        position_order: 5,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Sedang membangun",
          body: "Eksperimen animasi web 60fps & sistem grid modular.",
          bg_color: "#FEF9C3",
          grid_x: 1,
          grid_y: 1,
        },
      },
      {
        id: "raka-blog",
        user_id: "showcase-rakadev",
        type: "social",
        position_order: 8,
        col_span: 2,
        row_span: 1,
        content: {
          platform: "custom",
          url: "https://nextjs.org",
          username: "",
          custom_title: "Catatan Teknis",
          site_description: "Artikel performa React & CSS Grid",
          grid_x: 0,
          grid_y: 2,
        },
      },
      {
        id: "raka-ig",
        user_id: "showcase-rakadev",
        type: "social",
        position_order: 10,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "instagram",
          url: "https://instagram.com",
          username: "raka.dev",
          grid_x: 2,
          grid_y: 2,
        },
      },
      {
        id: "raka-loc",
        user_id: "showcase-rakadev",
        type: "text",
        position_order: 11,
        col_span: 1,
        row_span: 1,
        content: {
          title: "Jakarta",
          body: "",
          bg_color: "#F3E8FF",
          text_align: "center",
          grid_x: 3,
          grid_y: 2,
        },
      },
    ],
  },
  {
    role: "Visual Creator",
    accentHex: "#10B981",
    screenshotSrc: "/showcase/dimaslens.png",
    profile: {
      id: "showcase-dimaslens",
      username: "dimaslens",
      display_name: "Dimas Alfarizi",
      bio: "Bikin video pendek, fotografi produk, dan konten kreatif untuk brand lokal.",
      avatar_url: makeAvatarDataUri("DA", "#10B981", "#FFFFFF"),
      theme: "light",
      created_at: SHOWCASE_TIMESTAMP,
      updated_at: SHOWCASE_TIMESTAMP,
    },
    items: [
      {
        id: "dimas-yt",
        user_id: "showcase-dimaslens",
        type: "social",
        position_order: 0,
        col_span: 2,
        row_span: 1,
        content: {
          platform: "youtube",
          url: "https://youtube.com",
          username: "dimaslens",
          grid_x: 0,
          grid_y: 0,
        },
      },
      {
        id: "dimas-ig",
        user_id: "showcase-dimaslens",
        type: "social",
        position_order: 2,
        col_span: 1,
        row_span: 2,
        content: {
          platform: "instagram",
          url: "https://instagram.com",
          username: "dimas.lens",
          grid_x: 2,
          grid_y: 0,
        },
      },
      {
        id: "dimas-quote",
        user_id: "showcase-dimaslens",
        type: "text",
        position_order: 3,
        col_span: 1,
        row_span: 1,
        content: {
          title: "Bandung",
          body: "",
          bg_color: "#FEF9C3",
          text_align: "center",
          grid_x: 3,
          grid_y: 0,
        },
      },
      {
        id: "dimas-book",
        user_id: "showcase-dimaslens",
        type: "text",
        position_order: 4,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Jadwal Pemotretan",
          body: "Booking studio & konten produk brand lokal.",
          bg_color: "#ECFDF5",
          grid_x: 0,
          grid_y: 1,
        },
      },
      {
        id: "dimas-web",
        user_id: "showcase-dimaslens",
        type: "social",
        position_order: 7,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "custom",
          url: "https://behance.net",
          username: "",
          custom_title: "Galeri",
          site_description: "Lihat katalog visual",
          grid_x: 3,
          grid_y: 1,
        },
      },
      {
        id: "dimas-li",
        user_id: "showcase-dimaslens",
        type: "social",
        position_order: 8,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "linkedin",
          url: "https://linkedin.com",
          username: "dimasalfarizi",
          grid_x: 0,
          grid_y: 2,
        },
      },
      {
        id: "dimas-gear",
        user_id: "showcase-dimaslens",
        type: "text",
        position_order: 9,
        col_span: 2,
        row_span: 1,
        content: {
          title: "Gear Favorit",
          body: "Kamera mirrorless, lensa 35mm, dan lighting ringkas.",
          bg_color: "#EFF6FF",
          grid_x: 1,
          grid_y: 2,
        },
      },
      {
        id: "dimas-x",
        user_id: "showcase-dimaslens",
        type: "social",
        position_order: 11,
        col_span: 1,
        row_span: 1,
        content: {
          platform: "twitter",
          url: "https://x.com",
          username: "dimaslens",
          grid_x: 3,
          grid_y: 2,
        },
      },
    ],
  },
] as const;

const ENTRY_BY_USERNAME = new Map<string, ShowcaseEntry>(
  SHOWCASE_ENTRIES.map((entry) => [
    (entry.profile.username ?? "").toLowerCase(),
    entry,
  ]),
);

const ENTRY_BY_ID = new Map<string, ShowcaseEntry>(
  SHOWCASE_ENTRIES.map((entry) => [entry.profile.id, entry]),
);

export function isShowcaseProfileId(userId: string): boolean {
  return ENTRY_BY_ID.has(userId);
}

export function isShowcaseUsername(username: string): boolean {
  return ENTRY_BY_USERNAME.has(username.toLowerCase());
}

export function getShowcaseProfileByUsername(
  username: string,
): Profile | null {
  return ENTRY_BY_USERNAME.get(username.toLowerCase())?.profile ?? null;
}

export function getShowcaseItemsByUserId(userId: string): BentoItem[] | null {
  return ENTRY_BY_ID.get(userId)?.items ?? null;
}
