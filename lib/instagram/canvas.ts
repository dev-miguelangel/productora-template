/**
 * Pieza gráfica para Instagram dibujada en el navegador (HTML5 Canvas).
 * Mantiene el lenguaje del sitio: cuadro con franjas negras (letterbox),
 * nombre en Archivo extendido y el color de acento de la productora.
 */
import { onAccentColor } from "@/lib/theme";
import type { Project, SiteSettings } from "@/types";

export type IgFormat = "story" | "reel" | "square" | "portrait";

export const IG_FORMATS: Record<IgFormat, { label: string; ratio: string; width: number; height: number }> = {
  story: { label: "Historia", ratio: "9:16", width: 1080, height: 1920 },
  reel: { label: "Reel", ratio: "9:16", width: 1080, height: 1920 },
  square: { label: "Post", ratio: "1:1", width: 1080, height: 1080 },
  portrait: { label: "Post", ratio: "4:5", width: 1080, height: 1350 },
};

const COLORS = {
  canvas: "#0e1a1f",
  ink: "#ebe6dc",
  muted: "#8fa1a3",
  letterbox: "#000000",
};

interface Layout {
  pad: number;
  imageTop: number;
  bar: number;
  brandSize: number;
  titleSize: number;
  titleMinSize: number;
  titleLines: number;
  metaSize: number;
  badgeSize: number;
  footerAtTop: boolean;
}

const LAYOUTS: Record<IgFormat, Layout> = {
  story: { pad: 80, imageTop: 420, bar: 70, brandSize: 46, titleSize: 104, titleMinSize: 64, titleLines: 3, metaSize: 38, badgeSize: 34, footerAtTop: false },
  reel: { pad: 80, imageTop: 420, bar: 70, brandSize: 46, titleSize: 104, titleMinSize: 64, titleLines: 3, metaSize: 38, badgeSize: 34, footerAtTop: false },
  square: { pad: 64, imageTop: 120, bar: 0, brandSize: 34, titleSize: 64, titleMinSize: 44, titleLines: 2, metaSize: 30, badgeSize: 26, footerAtTop: true },
  portrait: { pad: 72, imageTop: 150, bar: 24, brandSize: 38, titleSize: 80, titleMinSize: 50, titleLines: 2, metaSize: 32, badgeSize: 28, footerAtTop: false },
};

export interface IgCardOptions {
  format: IgFormat;
  project: Pick<Project, "type" | "title" | "client" | "category" | "year">;
  settings: Pick<SiteSettings, "siteName" | "accentColor">;
  image: HTMLImageElement | null;
}

function fontFamily(): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim();
  return value || "system-ui, sans-serif";
}

function setFont(ctx: CanvasRenderingContext2D, weight: number, size: number, wide: boolean) {
  ctx.font = `${weight} ${size}px ${fontFamily()}`;
  if ("fontStretch" in ctx) {
    (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = wide ? "expanded" : "normal";
  }
}

/** Asegura que Archivo (normal y extendida) esté cargada antes de dibujar. */
export async function loadIgFonts(): Promise<void> {
  const family = fontFamily();
  await Promise.all([
    document.fonts.load(`800 80px ${family}`),
    document.fonts.load(`600 40px ${family}`),
    document.fonts.load(`400 40px ${family}`),
  ]).catch(() => undefined);
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Ajusta el tamaño del título para que entre en `maxLines` líneas. */
function fitTitle(ctx: CanvasRenderingContext2D, title: string, maxWidth: number, layout: Layout) {
  for (let size = layout.titleSize; size >= layout.titleMinSize; size -= 4) {
    setFont(ctx, 800, size, true);
    const lines = wrap(ctx, title, maxWidth);
    const fits = lines.length <= layout.titleLines && lines.every((l) => ctx.measureText(l).width <= maxWidth);
    if (fits) return { size, lines };
  }
  setFont(ctx, 800, layout.titleMinSize, true);
  const lines = wrap(ctx, title, maxWidth).slice(0, layout.titleLines);
  const last = lines.length - 1;
  while (ctx.measureText(`${lines[last]}…`).width > maxWidth && lines[last].length > 1) {
    lines[last] = lines[last].slice(0, -1);
  }
  lines[last] = `${lines[last].trimEnd()}…`;
  return { size: layout.titleMinSize, lines };
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = (img.naturalHeight - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function renderIgCard(canvas: HTMLCanvasElement, options: IgCardOptions): void {
  const { format, project, settings, image } = options;
  const { width: W, height: H } = IG_FORMATS[format];
  const L = LAYOUTS[format];
  const accent = /^#[0-9a-fA-F]{6}$/.test(settings.accentColor) ? settings.accentColor : "#f0a23b";

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // Fondo
  ctx.fillStyle = COLORS.canvas;
  ctx.fillRect(0, 0, W, H);

  // Marca
  setFont(ctx, 800, L.brandSize, true);
  ctx.fillStyle = COLORS.ink;
  const brandY = L.pad + L.brandSize * 0.8;
  ctx.fillText(settings.siteName, L.pad, brandY, W - L.pad * 2);

  const footerText = project.type === "photo" ? "Galería completa en el link de la bio" : "Ver en el link de la bio";
  if (L.footerAtTop) {
    setFont(ctx, 600, L.metaSize * 0.85, false);
    ctx.fillStyle = COLORS.muted;
    ctx.textAlign = "right";
    ctx.fillText(footerText, W - L.pad, brandY);
    ctx.textAlign = "left";
  }

  // Cuadro de cine: franjas negras + imagen 16:9 a todo el ancho
  const imageH = Math.round((W * 9) / 16);
  const frameTop = L.imageTop;
  ctx.fillStyle = COLORS.letterbox;
  ctx.fillRect(0, frameTop, W, imageH + L.bar * 2);
  const imageTop = frameTop + L.bar;
  if (image) {
    drawCover(ctx, image, 0, imageTop, W, imageH);
  } else {
    ctx.fillStyle = "#1c2b31";
    ctx.fillRect(0, imageTop, W, imageH);
  }
  const frameBottom = imageTop + imageH + L.bar;

  // Distintivo
  let y = frameBottom + L.pad * (format === "square" ? 0.6 : 0.9);
  setFont(ctx, 700, L.badgeSize, false);
  const badge = project.type === "photo" ? "Nueva sesión de fotos" : "Nuevo proyecto";
  const badgePadX = L.badgeSize * 0.7;
  const badgeH = L.badgeSize * 1.9;
  const badgeW = ctx.measureText(badge).width + badgePadX * 2;
  ctx.fillStyle = accent;
  roundRect(ctx, L.pad, y, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = onAccentColor(accent);
  ctx.fillText(badge, L.pad + badgePadX, y + badgeH * 0.66);
  y += badgeH + L.titleSize * 0.35;

  // Título
  const title = fitTitle(ctx, project.title, W - L.pad * 2, L);
  ctx.fillStyle = COLORS.ink;
  for (const line of title.lines) {
    y += title.size * 0.98;
    ctx.fillText(line, L.pad, y);
  }

  // Datos
  setFont(ctx, 400, L.metaSize, false);
  ctx.fillStyle = COLORS.muted;
  const meta = [project.client, project.category, String(project.year)].filter(Boolean).join("   ");
  y += L.metaSize * 1.7;
  ctx.fillText(meta, L.pad, y, W - L.pad * 2);

  // Pie: invitación a ver el video
  if (!L.footerAtTop) {
    const footerY = H - L.pad;
    ctx.fillStyle = accent;
    ctx.fillRect(L.pad, footerY - L.metaSize * 1.6, 64, 6);
    setFont(ctx, 600, L.metaSize, false);
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(footerText, L.pad, footerY);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

/**
 * Carga la portada sin contaminar el canvas: una portada personalizada solo
 * sirve si su servidor permite CORS; si no, se usa la miniatura de YouTube
 * a través del proxy del mismo origen (/api/thumb).
 */
export async function loadCoverImage(
  project: Pick<Project, "youtubeId" | "thumbnailUrl" | "images">,
): Promise<HTMLImageElement | null> {
  const isYouTube = project.thumbnailUrl.startsWith("https://img.youtube.com/");
  // Portada personalizada o fotos del trabajo: sirven si su servidor permite CORS.
  const candidates = [
    ...(project.thumbnailUrl && !isYouTube ? [project.thumbnailUrl] : []),
    ...project.images.filter((u) => u !== project.thumbnailUrl),
  ];
  for (const url of candidates.slice(0, 4)) {
    try {
      return await loadImage(url);
    } catch {
      // Sin CORS o enlace roto: probamos la siguiente.
    }
  }
  if (!project.youtubeId) return null;
  try {
    const maxres = await loadImage(`/api/thumb/${project.youtubeId}?q=maxresdefault`);
    if (maxres.naturalWidth > 120) return maxres;
  } catch {
    // maxres no existe para este video.
  }
  try {
    return await loadImage(`/api/thumb/${project.youtubeId}?q=hqdefault`);
  } catch {
    return null;
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo generar la imagen"))),
      "image/jpeg",
      0.92,
    );
  });
}
