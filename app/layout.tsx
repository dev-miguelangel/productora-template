import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { SiteSettingsProvider } from "@/components/site-settings-provider";
import { getPublicContent } from "@/lib/server/content";
import { themeStyle } from "@/lib/theme";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getPublicContent();
  return {
    title: { default: settings.siteName, template: `%s · ${settings.siteName}` },
    description: settings.tagline || settings.about.slice(0, 160),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getPublicContent();
  return (
    <html
      lang="es"
      data-theme={settings.theme}
      style={themeStyle(settings)}
      className={archivo.variable}
      suppressHydrationWarning
    >
      <body className="min-h-dvh">
        <SiteSettingsProvider initial={settings}>{children}</SiteSettingsProvider>
      </body>
    </html>
  );
}
