"use server";

import { updateTag } from "next/cache";
import { PUBLIC_CONTENT_TAG } from "@/lib/server/content";

/**
 * Fuerza a que la landing vuelva a leer Firestore tras un cambio en el admin.
 * No expone datos ni modifica nada: en el peor caso, alguien provoca una
 * lectura extra de contenido público.
 */
export async function refreshPublicContent(): Promise<void> {
  updateTag(PUBLIC_CONTENT_TAG);
}
