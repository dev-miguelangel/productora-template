import type { CSSProperties } from "react";
import type { SiteSettings } from "@/types";

const INK = "#10242a";
const WHITE = "#ffffff";

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/** Texto legible sobre el color de acento: tinta oscura o blanco. */
export function onAccentColor(accent: string): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) return INK;
  const l = luminance(accent);
  return contrast(l, luminance(INK)) >= contrast(l, luminance(WHITE)) ? INK : WHITE;
}

export function themeStyle(settings: Pick<SiteSettings, "accentColor">): CSSProperties {
  return {
    "--accent": settings.accentColor,
    "--on-accent": onAccentColor(settings.accentColor),
  } as CSSProperties;
}

/** Aplica tema y acento al <html> en el cliente (vista previa y modo prototipo). */
export function applyThemeToDocument(
  settings: Pick<SiteSettings, "accentColor" | "theme">,
): void {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  for (const [key, value] of Object.entries(themeStyle(settings))) {
    root.style.setProperty(key, String(value));
  }
}
