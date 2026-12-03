/**
 * Validación compartida por ambos providers. Los límites coinciden con
 * firestore.rules: si cambias uno, cambia el otro.
 */
import { parseYouTubeId } from "@/lib/youtube";
import {
  LANDING_LAYOUTS,
  SOCIAL_NETWORKS,
  type MessageInput,
  type Project,
  type ProjectInput,
  type SiteSettingsInput,
} from "@/types";
import { ValidationError } from "./types";

export const LIMITS = {
  title: 120,
  client: 120,
  category: 40,
  url: 500,
  minYear: 1900,
  maxYear: 2100,
  maxOrder: 100_000,
  maxImages: 30,
  siteName: 80,
  tagline: 160,
  about: 3000,
  email: 200,
  phone: 40,
  location: 120,
  maxCategories: 20,
  projectId: 40,
  name: 100,
  projectType: 60,
  message: 5000,
} as const;

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function str(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== "string") throw new ValidationError(`${field}: debe ser texto`);
  const v = value.trim();
  if (v.length < min) throw new ValidationError(`${field}: es obligatorio`);
  if (v.length > max) throw new ValidationError(`${field}: máximo ${max} caracteres`);
  return v;
}

function url(value: unknown, field: string, required: boolean): string {
  const v = str(value, field, required ? 1 : 0, LIMITS.url);
  if (v && !/^https?:\/\//.test(v)) {
    throw new ValidationError(`${field}: debe empezar con https://`);
  }
  return v;
}

function int(value: unknown, field: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new ValidationError(`${field}: debe ser un entero entre ${min} y ${max}`);
  }
  return value;
}

/** Los campos editables de un proyecto existente. */
export function toProjectInput(project: Project, overrides: Partial<ProjectInput> = {}): ProjectInput {
  const { type, title, client, category, youtubeUrl, thumbnailUrl, images, year, featured, visible, order } = project;
  return { type, title, client, category, youtubeUrl, thumbnailUrl, images, year, featured, visible, order, ...overrides };
}

/** Separa una lista de URLs pegadas (una por línea, o separadas por espacios). */
export function splitImageUrls(text: string): string[] {
  return text
    .split(/[\s,]+/)
    .map((u) => u.trim())
    .filter(Boolean);
}

export function normalizeProject(
  input: ProjectInput,
): ProjectInput & { youtubeId: string } {
  const type = input.type ?? "video";
  if (type !== "video" && type !== "photo") {
    throw new ValidationError("Tipo: debe ser video o fotografía");
  }

  const common = {
    type,
    title: str(input.title, "Título", 1, LIMITS.title),
    client: str(input.client, "Cliente", 0, LIMITS.client),
    category: str(input.category, "Categoría", 1, LIMITS.category),
    year: int(input.year, "Año", LIMITS.minYear, LIMITS.maxYear),
    featured: Boolean(input.featured),
    // Sin el campo (datos anteriores) el trabajo es visible.
    visible: input.visible !== false,
    order: int(input.order, "Orden", 0, LIMITS.maxOrder),
  };

  if (type === "photo") {
    const images = [...new Set((input.images ?? []).map((u, i) => url(u, `Foto ${i + 1}`, true)))];
    if (images.length < 1) throw new ValidationError("Fotos: agrega al menos una");
    if (images.length > LIMITS.maxImages) {
      throw new ValidationError(`Fotos: máximo ${LIMITS.maxImages} por trabajo`);
    }
    const cover = url(input.thumbnailUrl, "Portada", false);
    return { ...common, youtubeUrl: "", youtubeId: "", images, thumbnailUrl: cover || images[0] };
  }

  const youtubeUrl = url(input.youtubeUrl, "URL de YouTube", true);
  const youtubeId = parseYouTubeId(youtubeUrl);
  if (!youtubeId) throw new ValidationError("URL de YouTube: no es un video válido");
  return {
    ...common,
    youtubeUrl,
    youtubeId,
    images: [],
    thumbnailUrl: url(input.thumbnailUrl, "Miniatura", true),
  };
}

export function normalizeSettings(input: SiteSettingsInput): SiteSettingsInput {
  const email = str(input.email, "Email", 0, LIMITS.email);
  if (email && !EMAIL_RE.test(email)) throw new ValidationError("Email: formato inválido");
  if (!HEX_RE.test(input.accentColor)) {
    throw new ValidationError("Color de acento: usa formato #rrggbb");
  }
  if (input.theme !== "dark" && input.theme !== "light") {
    throw new ValidationError("Tema: debe ser claro u oscuro");
  }
  const categories = [
    ...new Set(input.categories.map((c) => str(c, "Categoría", 1, LIMITS.category))),
  ];
  if (categories.length < 1 || categories.length > LIMITS.maxCategories) {
    throw new ValidationError(`Categorías: entre 1 y ${LIMITS.maxCategories}`);
  }
  const socials = Object.fromEntries(
    SOCIAL_NETWORKS.map((net) => [net, url(input.socials?.[net] ?? "", net, false)]),
  ) as SiteSettingsInput["socials"];

  return {
    siteName: str(input.siteName, "Nombre", 1, LIMITS.siteName),
    tagline: str(input.tagline, "Eslogan", 0, LIMITS.tagline),
    logoUrl: url(input.logoUrl, "Logo", false),
    accentColor: input.accentColor.toLowerCase(),
    theme: input.theme,
    about: str(input.about, "Sobre nosotros", 0, LIMITS.about),
    email,
    phone: str(input.phone, "Teléfono", 0, LIMITS.phone),
    location: str(input.location, "Ubicación", 0, LIMITS.location),
    categories,
    socials,
    showreelProjectId: str(input.showreelProjectId, "Showreel", 0, LIMITS.projectId),
    layout: (LANDING_LAYOUTS as readonly string[]).includes(input.layout) ? input.layout : "cinema",
  };
}

export function normalizeMessage(input: MessageInput): MessageInput {
  const email = str(input.email, "Email", 3, LIMITS.email);
  if (!EMAIL_RE.test(email)) throw new ValidationError("Email: formato inválido");
  return {
    name: str(input.name, "Nombre", 1, LIMITS.name),
    email,
    projectType: str(input.projectType, "Tipo de proyecto", 1, LIMITS.projectType),
    message: str(input.message, "Mensaje", 1, LIMITS.message),
  };
}
