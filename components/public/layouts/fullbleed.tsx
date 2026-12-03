"use client";

import { ArrowDown, Play } from "lucide-react";
import { Thumb } from "@/components/thumb";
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

/** La portada ocupa toda la pantalla y los trabajos van de borde a borde. */
export function FullBleedLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  const filter = useWorkFilter(projects, settings.categories);

  return (
    <>
      <SiteHeader settings={settings} />
      <main>
        <section aria-label="Portada" className="relative flex h-dvh min-h-[32rem] items-end overflow-hidden bg-letterbox text-white">
          {showreel && (
            <Thumb src={showreel.thumbnailUrl} alt="" loading="eager" fetchPriority="high"
              className="absolute inset-0 size-full object-cover motion-safe:animate-[slow-zoom_18s_ease-out_both]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40" />
          <div className="relative mx-auto w-full max-w-[110rem] px-4 pb-10 sm:px-8 sm:pb-16">
            <h1
              style={fitTitleStyle(settings.siteName)}
              className="font-wide max-w-[14ch] leading-[0.9] font-extrabold tracking-tight text-balance [--fit-max:9.5rem] [--fit-w:calc(100vw-4rem)]"
            >
              {settings.siteName}
            </h1>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
              {settings.tagline && <p className="max-w-xl text-lg text-white/80 sm:text-xl">{settings.tagline}</p>}
              <div className="flex items-center gap-6">
                {showreel && (
                  <button type="button" onClick={() => onOpen(showreel)} className="group flex items-center gap-3 text-left">
                    <span className="grid size-14 place-items-center rounded-full bg-accent text-on-accent transition-transform group-hover:scale-105">
                      <Play className="size-6 translate-x-0.5 fill-current" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-semibold">{showreelLabel(showreel)}</span>
                      <span className="block text-sm text-white/65">{showreel.title}</span>
                    </span>
                  </button>
                )}
                <a href="#trabajos" aria-label="Ir a los trabajos" className="hidden rounded-full border border-white/30 p-3 hover:border-white sm:block">
                  <ArrowDown className="size-5" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="trabajos" aria-labelledby="trabajos-title" className="scroll-mt-0 pt-16 sm:pt-24">
          <div className="mx-auto flex max-w-[110rem] flex-wrap items-baseline justify-between gap-x-10 gap-y-5 px-4 sm:px-8">
            <h2 id="trabajos-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
              Trabajos
            </h2>
            <WorkFilters filter={filter} />
          </div>
          {filter.visible.length === 0 ? (
            <EmptyWorks className="mx-auto mt-10 max-w-[110rem] px-4 sm:px-8" />
          ) : (
            <ul className="mt-10 grid sm:grid-cols-2 xl:grid-cols-3">
              {filter.visible.map((project) => (
                <li key={project.id}>
                  <button type="button" onClick={() => onOpen(project)}
                    className="group relative block w-full overflow-hidden bg-letterbox text-left text-white focus-visible:outline-none">
                    <Thumb src={project.thumbnailUrl} alt=""
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-black/0 transition-colors group-hover:via-black/30" />
                    <span className="absolute inset-0 border-4 border-transparent transition-colors group-hover:border-accent group-focus-visible:border-accent" />
                    <TypeBadge project={project} className="absolute top-4 left-4" />
                    <span className="absolute inset-x-5 bottom-5">
                      <span className="block text-xl font-semibold">{project.title}</span>
                      <WorkMeta project={project} className="mt-1 text-white/70" />
                    </span>
                  </button>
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
