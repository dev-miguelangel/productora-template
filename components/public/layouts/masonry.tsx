"use client";

import { Play } from "lucide-react";
import { Thumb } from "@/components/thumb";
import type { Project } from "@/types";
import { AboutContact } from "../about-contact";
import { SiteHeader } from "../site-header";
import {
  EmptyWorks,
  fitTitleStyle,
  showreelLabel,
  TypeBadge,
  useWorkFilter,
  WorkFilters,
  type LayoutProps,
} from "./shared";

/**
 * Proporciones que rotan para que el muro tenga ritmo. Las fotos conservan
 * su proporción real; las portadas de video (siempre 16:9) se recortan.
 */
const VIDEO_RATIOS = ["aspect-[4/5]", "aspect-video", "aspect-square", "aspect-[4/3]", "aspect-[16/10]"];

/** Muro de trabajos en columnas, como un tablero de inspiración. */
export function MasonryLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  const filter = useWorkFilter(projects, settings.categories);

  return (
    <>
      <SiteHeader settings={settings} variant="solid" />
      <main>
        <section aria-label="Portada" className="mx-auto max-w-[110rem] px-4 pt-6 pb-10 sm:px-8 sm:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              <h1
                style={fitTitleStyle(settings.siteName)}
                className="font-wide leading-[0.92] font-extrabold tracking-tight text-balance [--fit-max:7rem] [--fit-w:calc(100vw-4rem)]"
              >
                {settings.siteName}
              </h1>
              {settings.tagline && <p className="mt-4 max-w-xl text-lg text-muted sm:text-xl">{settings.tagline}</p>}
            </div>
            {showreel && (
              <button type="button" onClick={() => onOpen(showreel)} className="group flex items-center gap-3 text-left">
                <span className="grid size-12 place-items-center rounded-full bg-accent text-on-accent transition-transform group-hover:scale-105">
                  <Play className="size-5 translate-x-0.5 fill-current" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{showreelLabel(showreel)}</span>
                  <span className="block text-sm text-muted">{showreel.title}</span>
                </span>
              </button>
            )}
          </div>
        </section>

        <section id="trabajos" aria-labelledby="trabajos-title" className="mx-auto max-w-[110rem] scroll-mt-6 px-4 pb-16 sm:px-8 sm:pb-24">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5 border-t border-line pt-8">
            <h2 id="trabajos-title" className="text-xl font-semibold">Trabajos</h2>
            <WorkFilters filter={filter} />
          </div>
          {filter.visible.length === 0 ? (
            <EmptyWorks className="mt-10" />
          ) : (
            <ul className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
              {filter.visible.map((project, i) => (
                <li key={project.id} className="mb-4 break-inside-avoid">
                  <MasonryCard project={project} ratio={VIDEO_RATIOS[i % VIDEO_RATIOS.length]} onOpen={onOpen} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <AboutContact settings={settings} />
      </main>
    </>
  );
}

function MasonryCard({ project, ratio, onOpen }: { project: Project; ratio: string; onOpen: (p: Project) => void }) {
  const isPhoto = project.type === "photo";
  return (
    <button type="button" onClick={() => onOpen(project)} className="group block w-full text-left focus-visible:outline-none">
      <span className="viewfinder relative block overflow-hidden bg-letterbox">
        <Thumb src={project.thumbnailUrl} alt=""
          className={`w-full object-cover transition-opacity duration-500 group-hover:opacity-85 ${isPhoto ? "h-auto" : ratio}`} />
        <TypeBadge project={project} className="absolute top-3 left-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
      </span>
      <span className="mt-2 flex items-baseline justify-between gap-3">
        <span className="font-medium group-hover:text-accent-ink">{project.title}</span>
        <span className="tabular shrink-0 text-sm text-muted">{project.year}</span>
      </span>
    </button>
  );
}
