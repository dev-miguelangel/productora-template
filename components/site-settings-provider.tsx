"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useData } from "@/lib/hooks/use-data";
import { applyThemeToDocument } from "@/lib/theme";
import type { SiteSettings } from "@/types";

interface SiteSettingsContextValue {
  settings: SiteSettings;
  reload: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | null>(null);

const loadSettings = (p: { getSettings(): Promise<SiteSettings> }) => p.getSettings();

/**
 * Configuración del sitio disponible en toda la app. Parte de lo renderizado
 * en el servidor; en prototipo se actualiza con lo guardado en el navegador.
 */
export function SiteSettingsProvider({
  initial,
  children,
}: {
  initial: SiteSettings;
  children: ReactNode;
}) {
  const { data, reload } = useData(loadSettings, { initial });
  const settings = data ?? initial;

  useEffect(() => {
    applyThemeToDocument(settings);
  }, [settings]);

  return (
    <SiteSettingsContext value={{ settings, reload }}>{children}</SiteSettingsContext>
  );
}

export function useSiteSettings(): SiteSettingsContextValue {
  const value = useContext(SiteSettingsContext);
  if (!value) throw new Error("useSiteSettings requiere <SiteSettingsProvider>");
  return value;
}
