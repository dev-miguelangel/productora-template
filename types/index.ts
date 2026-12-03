export type ThemeMode = "dark" | "light";

/** Un trabajo es un video de YouTube o una galería de fotos. */
export type ProjectType = "video" | "photo";

export interface Project {
  id: string;
  type: ProjectType;
  title: string;
  client: string;
  category: string;
  /** Solo video; "" en fotografía. */
  youtubeUrl: string;
  /** Solo video; "" en fotografía. */
  youtubeId: string;
  /** Portada. En fotografía, por defecto la primera foto. */
  thumbnailUrl: string;
  /** Solo fotografía: URLs de las fotos, en orden. [] en video. */
  images: string[];
  year: number;
  featured: boolean;
  /** false = oculto: solo lo ve el admin (no aparece en el sitio ni por enlace). */
  visible: boolean;
  order: number;
  /** epoch ms */
  createdAt: number;
  /** epoch ms */
  updatedAt: number;
}

/** Lo que el admin edita. `youtubeId` se deriva de `youtubeUrl`. */
export type ProjectInput = Pick<
  Project,
  | "type"
  | "title"
  | "client"
  | "category"
  | "youtubeUrl"
  | "thumbnailUrl"
  | "images"
  | "year"
  | "featured"
  | "visible"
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

/** Diseños disponibles para la landing. "cinema" es el original. */
export const LANDING_LAYOUTS = ["cinema", "bento", "split", "masonry", "fullbleed", "editorial"] as const;

export type LandingLayout = (typeof LANDING_LAYOUTS)[number];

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
  /** Diseño de la landing. */
  layout: LandingLayout;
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
