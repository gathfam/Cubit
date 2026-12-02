export type BentoSize = {
  col_span: 1 | 2;
  row_span: 1 | 2;
};

export type SocialPlatform =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'custom';

export interface GridPosition {
  /** Layout desktop (4 kolom). */
  grid_x?: number;
  grid_y?: number;
  /** Layout mobile (2 kolom). Kosong = mengikuti urutan desktop (auto-flow). */
  mobile_grid_x?: number;
  mobile_grid_y?: number;
}

export interface SocialContent extends GridPosition {
  platform: SocialPlatform;
  url: string;
  username: string;
  custom_title?: string;
  site_title?: string;
  site_description?: string;
  favicon_url?: string;
}

export type TextAlign = 'left' | 'center' | 'right';

export interface TextContent extends GridPosition {
  title: string;
  body: string;
  bg_color?: string;
  text_align?: TextAlign;
}

export interface ImageContent extends GridPosition {
  image_url: string;
  caption?: string;
  alt_text?: string;
}

export type BentoItem = {
  id: string;
  user_id: string;
  position_order: number;
  col_span: 1 | 2;
  row_span: 1 | 2;
} & (
  | { type: 'social'; content: SocialContent }
  | { type: 'text'; content: TextContent }
  | { type: 'image'; content: ImageContent }
);

export type BentoItemType = BentoItem['type'];

export type ProfileTheme = 'light' | 'dark' | 'system';

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  theme: ProfileTheme;
  created_at: string;
  updated_at: string;
}
