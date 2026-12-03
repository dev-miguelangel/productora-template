"use client";

import { useCallback, useEffect, useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { getDataProvider, type DataProvider } from "@/lib/data";
import { useData } from "@/lib/hooks/use-data";
import type { Project, SiteSettings } from "@/types";
import { AboutContact } from "./about-contact";
import { Hero } from "./hero";
import { PortfolioGrid } from "./portfolio-grid";
import { SiteHeader } from "./site-header";
import { SocialLinks } from "./social-links";
import { ProjectModal } from "./project-modal";

const loadProjects = (p: DataProvider) => p.listProjects();
const PARAM = "proyecto";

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

  return (
    <>
      <SiteHeader settings={settings} />
      <main>
        <Hero settings={settings} showreel={pickShowreel(projects, settings)} onPlay={open} />
        <PortfolioGrid projects={projects} categories={settings.categories} onOpen={open} />
        <AboutContact settings={settings} />
      </main>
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
