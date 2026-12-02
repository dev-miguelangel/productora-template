export type ThemeMode = "dark" | "light";

export interface Project {
  id: string;
  title: string;
  client: string;
  category: string;
  youtubeUrl: string;
  youtubeId: string;
  thumbnailUrl: string;
  year: number;
  featured: boolean;
  order: number;
  /** epoch ms */
  createdAt: number;
  /** epoch ms */
  updatedAt: number;
}

/** Lo que el admin edita. `youtubeId` se deriva de `youtubeUrl`. */
export type ProjectInput = Pick<
  Project,
  | "title"
  | "client"
  | "category"
  | "youtubeUrl"
  | "thumbnailUrl"
  | "year"
  | "featured"
  | "order"
>;

export const SOCIAL_NETWORKS = [
  "instagram",
  "youtube",
  "vimeo",
  "tiktok",
  "linkedin",
  "whatsapp",
] as const;

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

/** URL completa por red; cadena vacía = no se muestra. */
export type SocialLinks = Record<SocialNetwork, string>;

export interface SiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  /** Color hexadecimal #rrggbb */
  accentColor: string;
  theme: ThemeMode;
  about: string;
  email: string;
  phone: string;
  location: string;
  categories: string[];
  socials: SocialLinks;
  /** id del proyecto mostrado como showreel; "" = el primero destacado */
  showreelProjectId: string;
  /** epoch ms */
  updatedAt: number;
}

export type SiteSettingsInput = Omit<SiteSettings, "updatedAt">;

export interface Message {
  id: string;
  name: string;
  email: string;
  projectType: string;
  message: string;
  read: boolean;
  /** epoch ms */
  createdAt: number;
}

export type MessageInput = Pick<
  Message,
  "name" | "email" | "projectType" | "message"
>;

/** projectId → número de reproducciones */
export type ProjectViews = Record<string, number>;
