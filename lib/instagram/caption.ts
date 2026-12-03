import type { Project, SiteSettings } from "@/types";

const BASE_TAGS = ["produccionaudiovisual", "filmmaking", "cinematografia", "videoproduccion"];

const PHOTO_TAGS = ["fotografia", "photography", "fotografoprofesional"];

const CATEGORY_TAGS: Record<string, string[]> = {
  comercial: ["comercial", "publicidad", "spot"],
  videoclip: ["videoclip", "musicvideo", "videomusical"],
  documental: ["documental", "documentary", "cinedocumental"],
  corporativo: ["videocorporativo", "branding", "contenidodemarca"],
};

/** "NN-producciones" → "nnproducciones"; quita tildes, espacios y símbolos. */
export function toHashtag(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]/g, "");
}

export function buildHashtags(
  project: Pick<Project, "category"> & Partial<Pick<Project, "type">>,
  siteName: string,
): string[] {
  const categoryKey = toHashtag(project.category);
  const tags = [
    toHashtag(siteName),
    ...(CATEGORY_TAGS[categoryKey] ?? [categoryKey]),
    ...(project.type === "photo" ? PHOTO_TAGS : []),
    ...BASE_TAGS,
  ].filter(Boolean);
  return [...new Set(tags)].map((t) => `#${t}`);
}

export function buildCaption(
  project: Pick<Project, "title" | "client" | "category" | "year"> & Partial<Pick<Project, "type">>,
  settings: Pick<SiteSettings, "siteName">,
  projectUrl: string,
): string {
  const isPhoto = project.type === "photo";
  const lines = [
    isPhoto ? `📷 Nueva sesión de fotos: ${project.title}` : `🎬 Nuevo proyecto: ${project.title}`,
    project.client ? `Cliente: ${project.client}` : null,
    `${project.category}, ${project.year}`,
    "",
    `Producción: ${settings.siteName}`,
    isPhoto
      ? `Mira la galería completa en el link de la bio o aquí: ${projectUrl}`
      : `Míralo completo en el link de la bio o aquí: ${projectUrl}`,
    "",
    buildHashtags(project, settings.siteName).join(" "),
  ];
  return lines.filter((line) => line !== null).join("\n");
}
