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
  WorkMeta,
  type LayoutProps,
} from "./shared";

/**
 * Posiciones en una grilla de 12 columnas, en un patrón de 4 que se repite:
 * imagen y texto se desplazan para romper la simetría, como en una revista.
 */
const PLACEMENTS = [
  { image: "lg:col-start-1 lg:col-span-8", text: "lg:col-start-10 lg:col-span-3 lg:self-end", ratio: "aspect-[16/10]" },
  { image: "lg:col-start-6 lg:col-span-6", text: "lg:col-start-2 lg:col-span-3 lg:row-start-1 lg:self-start lg:pt-16", ratio: "aspect-[4/5]" },
  { image: "lg:col-start-2 lg:col-span-6", text: "lg:col-start-9 lg:col-span-4 lg:self-center", ratio: "aspect-[3/2]" },
  { image: "lg:col-start-4 lg:col-span-9", text: "lg:col-start-1 lg:col-span-3 lg:row-start-1 lg:self-end", ratio: "aspect-video" },
];

/** Revista: titulares condensados enormes y trabajos desplazados en la grilla. */
export function EditorialLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  const filter = useWorkFilter(projects, settings.categories);

  return (
    <>
      <SiteHeader settings={settings} variant="solid" />
      <main>
        <section aria-label="Portada" className="mx-auto max-w-[110rem] px-4 pt-4 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            <h1
              style={fitTitleStyle(settings.siteName, 0.5)}
              className="font-condensed leading-[0.82] font-extrabold tracking-tight uppercase text-balance [--fit-max:13rem] [--fit-w:calc(100vw-2rem)] lg:col-span-9 lg:[--fit-w:calc(75vw-4rem)]"
            >
              {settings.siteName}
            </h1>
            {settings.tagline && (
              <p className="max-w-sm self-end text-lg leading-snug lg:col-span-3 lg:pb-4">{settings.tagline}</p>
            )}
          </div>

          {showreel && (
            <div className="mt-10 grid gap-6 lg:mt-16 lg:grid-cols-12">
              <div className="flex flex-col justify-end gap-4 lg:col-span-3">
                <span className="h-px w-12 bg-accent" aria-hidden />
                <button type="button" onClick={() => onOpen(showreel)} className="group flex items-center gap-3 text-left">
                  <span className="grid size-11 place-items-center rounded-full border border-ink/30 transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                    <Play className="size-4 translate-x-0.5 fill-current" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{showreelLabel(showreel)}</span>
                    <span className="block text-sm text-muted">{showreel.title}</span>
                  </span>
                </button>
              </div>
              <button type="button" onClick={() => onOpen(showreel)} tabIndex={-1} aria-hidden
                className="overflow-hidden bg-letterbox lg:col-span-9">
                <Thumb src={showreel.thumbnailUrl} alt="" loading="eager" fetchPriority="high"
                  className="aspect-[21/9] w-full object-cover transition-transform duration-700 hover:scale-[1.02]" />
              </button>
            </div>
          )}
        </section>

        <section id="trabajos" aria-labelledby="trabajos-title" className="mx-auto max-w-[110rem] scroll-mt-6 px-4 py-20 sm:px-8 sm:py-28">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-ink pb-4">
            <h2 id="trabajos-title" className="font-condensed text-5xl leading-none font-extrabold uppercase sm:text-7xl">
              Trabajos
            </h2>
            <WorkFilters filter={filter} />
          </div>
          {filter.visible.length === 0 ? (
            <EmptyWorks className="mt-10" />
          ) : (
            <ol className="mt-14 space-y-20 sm:space-y-28">
              {filter.visible.map((project, i) => (
                <li key={project.id}>
                  <EditorialEntry project={project} index={i} onOpen={onOpen} />
                </li>
              ))}
            </ol>
          )}
        </section>

        <AboutContact settings={settings} />
      </main>
    </>
  );
}

function EditorialEntry({ project, index, onOpen }: { project: Project; index: number; onOpen: (p: Project) => void }) {
  const place = PLACEMENTS[index % PLACEMENTS.length];
  // Las portadas de video son 16:9: en vertical se recortarían demasiado.
  const ratio = project.type === "video" && place.ratio === "aspect-[4/5]" ? "aspect-[16/10]" : place.ratio;
  return (
    <button type="button" onClick={() => onOpen(project)}
      className="group grid w-full gap-5 text-left focus-visible:outline-none lg:grid-cols-12 lg:gap-6">
      <span className={`viewfinder relative block overflow-hidden bg-letterbox ${place.image}`}>
        <Thumb src={project.thumbnailUrl} alt=""
          className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.02] ${ratio}`} />
        <TypeBadge project={project} className="absolute bottom-3 left-3" />
      </span>
      <span className={`block ${place.text}`}>
        {/* Los trabajos siguen el orden del portafolio: la numeración es real. */}
        <span className="tabular block text-sm text-muted">{String(index + 1).padStart(2, "0")}</span>
        <span className="font-condensed mt-2 block text-4xl leading-[0.95] font-extrabold uppercase group-hover:text-accent-ink sm:text-5xl">
          {project.title}
        </span>
        <WorkMeta project={project} className="mt-3 text-muted" />
      </span>
    </button>
  );
}
