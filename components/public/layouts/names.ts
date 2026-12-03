import type { LandingLayout } from "@/types";

export const LAYOUT_NAMES: Record<LandingLayout, string> = {
  cinema: "Cine",
  bento: "Bento grid",
  split: "Pantalla dividida",
  masonry: "Masonry",
  fullbleed: "Hero full bleed",
  editorial: "Editorial asimétrico",
};

export const LAYOUT_DESCRIPTIONS: Record<LandingLayout, string> = {
  cinema: "Portada en formato cine 2.39:1 con el nombre sobre la franja negra.",
  bento: "Mosaico de bloques de distintos tamaños: identidad, showreel, contacto y trabajos.",
  split: "Identidad fija a la izquierda y trabajos que se recorren a la derecha.",
  masonry: "Muro de trabajos en columnas, con proporciones variadas.",
  fullbleed: "La portada ocupa toda la pantalla y los trabajos van de borde a borde.",
  editorial: "Titulares condensados enormes y trabajos desplazados, como una revista.",
};
