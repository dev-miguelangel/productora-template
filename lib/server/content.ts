import { cacheLife, cacheTag } from "next/cache";
import { getDataProvider } from "@/lib/data";
import type { Project, SiteSettings } from "@/types";

export const PUBLIC_CONTENT_TAG = "public-content";

export interface PublicContent {
  settings: SiteSettings;
  projects: Project[];
}

/**
 * Contenido público renderizado en el servidor. En modo prototipo devuelve
 * el seed (el navegador luego aplica los cambios guardados en localStorage).
 * El admin invalida la caché al guardar (ver app/actions.ts).
 */
export async function getPublicContent(): Promise<PublicContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_CONTENT_TAG);

  const provider = await getDataProvider();
  const [settings, projects] = await Promise.all([
    provider.getSettings(),
    provider.listProjects(),
  ]);
  return { settings, projects };
}
