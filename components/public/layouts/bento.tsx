"use client";

import { ArrowDown, Mail, Play } from "lucide-react";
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
 * Tamaños de los bloques del portafolio, en un patrón que se repite cada
 * 6 trabajos. `grid-flow-dense` rellena los huecos.
 */
const SPANS = [
  "sm:col-span-2 sm:row-span-2",
  "",
  "sm:row-span-2",
  "",
  "sm:col-span-2",
  "",
];

/** Mosaico de bloques: identidad, showreel y contacto son piezas del mismo tablero. */
export function BentoLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  const filter = useWorkFilter(projects, settings.categories);
  const tile = "relative overflow-hidden rounded-2xl";

  return (
    <>
      <SiteHeader settings={settings} variant="solid" />
      <main>
        <section aria-label="Portada" className="mx-auto max-w-[110rem] px-4 sm:px-8">
          <div className="grid auto-rows-[minmax(9rem,auto)] gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className={`${tile} flex flex-col justify-end bg-surface p-6 sm:p-8 lg:col-span-2 lg:row-span-2`}>
              <h1
                style={fitTitleStyle(settings.siteName)}
                className="font-wide leading-[0.92] font-extrabold tracking-tight text-balance [--fit-max:5.5rem] [--fit-w:calc(100vw-6rem)] sm:[--fit-w:calc(50vw-5rem)]"
              >
                {settings.siteName}
              </h1>
              {settings.tagline && <p className="mt-4 max-w-md text-lg text-muted">{settings.tagline}</p>}
            </div>

            {showreel && (
              <button
                type="button"
                onClick={() => onOpen(showreel)}
                className={`${tile} group min-h-64 bg-letterbox text-left text-white sm:col-span-2 lg:row-span-2`}
              >
                <Thumb src={showreel.thumbnailUrl} alt="" loading="eager" fetchPriority="high"
                  className="absolute inset-0 size-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-[1.03]" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <span className="absolute bottom-5 left-5 flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-accent text-on-accent">
                    <Play className="size-5 translate-x-0.5 fill-current" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-semibold">{showreelLabel(showreel)}</span>
                    <span className="block text-sm text-white/70">{showreel.title}</span>
                  </span>
                </span>
              </button>
            )}

            <div className={`${tile} bg-surface p-6 lg:col-span-2`}>
              <p className="line-clamp-4 text-lg leading-snug text-pretty">{settings.about}</p>
              <a href="#nosotros" className="mt-3 inline-block text-sm text-accent-ink underline underline-offset-4">
                Conócenos
              </a>
            </div>

            <a href="#trabajos" className={`${tile} flex flex-col justify-between bg-surface p-6 hover:bg-ink/5`}>
              <span className="tabular font-wide text-5xl font-extrabold">{projects.length}</span>
              <span className="flex items-center justify-between text-sm text-muted">
                Trabajos publicados
                <ArrowDown className="size-4" aria-hidden />
              </span>
            </a>

            <a href="#contacto" className={`${tile} flex flex-col justify-between bg-accent p-6 text-on-accent hover:brightness-105`}>
              <Mail className="size-6" aria-hidden />
              <span className="text-xl font-semibold leading-tight">Cuéntanos tu proyecto</span>
            </a>
          </div>
        </section>

        <section id="trabajos" aria-labelledby="trabajos-title" className="mx-auto max-w-[110rem] scroll-mt-6 px-4 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5">
            <h2 id="trabajos-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
              Trabajos
            </h2>
            <WorkFilters filter={filter} />
          </div>
          {filter.visible.length === 0 ? (
            <EmptyWorks className="mt-10" />
          ) : (
            <ul className="mt-10 grid auto-rows-[14rem] grid-flow-dense gap-3 sm:grid-cols-2 lg:auto-rows-[16rem] lg:grid-cols-4">
              {filter.visible.map((project, i) => (
                <li key={project.id} className={SPANS[i % SPANS.length]}>
                  <BentoTile project={project} onOpen={onOpen} />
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

function BentoTile({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="group relative block size-full overflow-hidden rounded-2xl bg-letterbox text-left text-white"
    >
      <Thumb src={project.thumbnailUrl} alt=""
        className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent" />
      <TypeBadge project={project} className="absolute top-3 left-3" />
      <span className="absolute inset-x-4 bottom-4">
        <span className="block text-lg font-semibold leading-tight">{project.title}</span>
        <span className="mt-1 block text-sm text-white/70">
          {[project.client, project.year].filter(Boolean).join(", ")}
        </span>
      </span>
    </button>
  );
}
