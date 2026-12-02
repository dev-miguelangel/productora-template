const ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extrae el ID de 11 caracteres de una URL de YouTube.
 * Soporta watch?v=, youtu.be/, shorts/, embed/, live/, m.youtube.com,
 * youtube-nocookie.com y un ID suelto. Devuelve null si no es válida.
 */
export function parseYouTubeId(input: string): string | null {
  const value = input.trim();
  if (ID_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value.startsWith("http") ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      candidate = url.searchParams.get("v");
    } else {
      const [, kind, id] = url.pathname.split("/");
      if (["shorts", "embed", "live", "v"].includes(kind)) candidate = id ?? null;
    }
  }

  return candidate && ID_PATTERN.test(candidate) ? candidate : null;
}

export type ThumbnailQuality = "maxresdefault" | "hqdefault";

export function youTubeThumbnail(
  id: string,
  quality: ThumbnailQuality = "maxresdefault",
): string {
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

export function youTubeEmbedUrl(id: string, autoplay = true): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (autoplay) params.set("autoplay", "1");
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

export function youTubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

/**
 * Si no existe maxresdefault, YouTube responde con un placeholder gris
 * de 120×90 en lugar de un error. Solo funciona en el navegador.
 */
export function resolveBestThumbnail(id: string): Promise<string> {
  const maxres = youTubeThumbnail(id, "maxresdefault");
  const fallback = youTubeThumbnail(id, "hqdefault");
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 120 ? maxres : fallback);
    img.onerror = () => resolve(fallback);
    img.src = maxres;
  });
}
