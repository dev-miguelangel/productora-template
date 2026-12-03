"use client";

import { useCallback, useEffect, useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { getDataProvider, type DataProvider } from "@/lib/data";
import { useData } from "@/lib/hooks/use-data";
import { LANDING_LAYOUTS, type LandingLayout, type Project, type SiteSettings } from "@/types";
import { BentoLayout } from "./layouts/bento";
import { CinemaLayout } from "./layouts/cinema";
import { EditorialLayout } from "./layouts/editorial";
import { FullBleedLayout } from "./layouts/fullbleed";
import { LAYOUT_NAMES } from "./layouts/names";
import { MasonryLayout } from "./layouts/masonry";
import type { LayoutProps } from "./layouts/shared";
import { SplitLayout } from "./layouts/split";
import { SocialLinks } from "./social-links";
import { ProjectModal } from "./project-modal";

const loadProjects = (p: DataProvider) => p.listProjects();
const PARAM = "proyecto";
const PREVIEW_PARAM = "diseno";

const LAYOUTS: Record<LandingLayout, (props: LayoutProps) => React.ReactNode> = {
  cinema: CinemaLayout,
  bento: BentoLayout,
  split: SplitLayout,
  masonry: MasonryLayout,
  fullbleed: FullBleedLayout,
  editorial: EditorialLayout,
};

/** El showreel elegido; si no hay, el primer video destacado, luego cualquier video. */
function pickShowreel(projects: Project[], settings: SiteSettings): Project | null {
  const videos = projects.filter((p) => p.type === "video");
  return (
    projects.find((p) => p.id === settings.showreelProjectId) ??
    videos.find((p) => p.featured) ??
    videos[0] ??
    projects.find((p) => p.featured) ??
    projects[0] ??
    null
  );
}

/** Cuenta una reproducción por proyecto y sesión del navegador. */
async function countView(projectId: string) {
  const key = `productora:viewed:${projectId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    await (await getDataProvider()).incrementViews(projectId);
  } catch {
    // Las estadísticas nunca deben interrumpir la reproducción.
  }
}

export function Landing({ initialProjects }: { initialProjects: Project[] }) {
  const { settings } = useSiteSettings();
  const { data } = useData(loadProjects, { initial: initialProjects });
  const projects = data ?? initialProjects;
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = projects.find((p) => p.id === activeId) ?? null;

  const open = useCallback((project: Project) => {
    setActiveId(project.id);
    void countView(project.id);
    const url = new URL(window.location.href);
    url.searchParams.set(PARAM, project.id);
    window.history.replaceState(null, "", url);
  }, []);

  const close = useCallback(() => {
    setActiveId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete(PARAM);
    window.history.replaceState(null, "", url);
  }, []);

  // Enlace directo compartido: /?proyecto=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(PARAM);
    const project = id ? projects.find((p) => p.id === id) : undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el navegador
    if (project) open(project);
    // Solo al cargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Vista previa desde la configuración: /?diseno=<layout> (no guarda nada).
  const [preview, setPreview] = useState<LandingLayout | null>(null);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get(PREVIEW_PARAM);
    if (value && (LANDING_LAYOUTS as readonly string[]).includes(value)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- la URL solo existe en el navegador
      setPreview(value as LandingLayout);
    }
  }, []);

  const layout = preview ?? settings.layout ?? "cinema";
  const Layout = LAYOUTS[layout] ?? CinemaLayout;
  const showreel = pickShowreel(projects, settings);

  return (
    <>
      {preview && (
        <PreviewBar
          layout={preview}
          onExit={() => {
            setPreview(null);
            const url = new URL(window.location.href);
            url.searchParams.delete(PREVIEW_PARAM);
            window.history.replaceState(null, "", url);
          }}
        />
      )}
      <Layout settings={settings} projects={projects} showreel={showreel} onOpen={open} />
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[110rem] flex-wrap items-center justify-between gap-6 px-4 py-10 text-sm text-muted sm:px-8">
          <p className="font-wide font-extrabold text-ink">{settings.siteName}</p>
          <SocialLinks socials={settings.socials} />
        </div>
      </footer>
      <ProjectModal project={active} onClose={close} />
    </>
  );
}

function PreviewBar({ layout, onExit }: { layout: LandingLayout; onExit: () => void }) {
  return (
    <div role="status" className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="flex items-center gap-4 rounded-full border border-line bg-surface px-5 py-2.5 text-sm shadow-lg">
        <span>
          Vista previa: <strong className="font-semibold">{LAYOUT_NAMES[layout]}</strong>
        </span>
        <button type="button" onClick={onExit} className="text-accent-ink underline underline-offset-4">
          Ver diseño guardado
        </button>
      </div>
    </div>
  );
}
