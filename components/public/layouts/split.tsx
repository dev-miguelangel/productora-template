"use client";

import { Play } from "lucide-react";
import { Thumb } from "@/components/thumb";
import { AboutContact } from "../about-contact";
import { NAV, SiteLogo } from "../site-header";
import { SocialLinks } from "../social-links";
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
 * Pantalla dividida: la identidad queda fija a la izquierda, en colores
 * invertidos, mientras los trabajos se recorren a la derecha.
 */
export function SplitLayout({ settings, projects, showreel, onOpen }: LayoutProps) {
  const filter = useWorkFilter(projects, settings.categories);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="bg-ink text-canvas lg:sticky lg:top-0 lg:h-dvh">
        <div className="flex h-full flex-col justify-between gap-12 px-6 py-8 sm:px-10 sm:py-10">
          <div className="flex items-center justify-between gap-6">
            <a href="#" className="min-w-0"><SiteLogo settings={settings} /></a>
            <nav aria-label="Principal">
              <ul className="flex gap-5 text-sm">
                {NAV.map(({ href, label, mobile }) => (
                  <li key={href} className={mobile ? "" : "hidden sm:block"}>
                    <a href={href} className="opacity-70 hover:opacity-100">{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div>
            <h1
              style={fitTitleStyle(settings.siteName)}
              className="font-wide leading-[0.9] font-extrabold tracking-tight text-balance [--fit-max:6.5rem] [--fit-w:calc(100vw-4rem)] sm:[--fit-w:calc(100vw-6rem)] lg:[--fit-w:calc(41.6vw-6rem)]"
            >
              {settings.siteName}
            </h1>
            {settings.tagline && <p className="mt-6 max-w-md text-lg opacity-70">{settings.tagline}</p>}
            {showreel && (
              <button type="button" onClick={() => onOpen(showreel)} className="group mt-8 flex items-center gap-3 text-left">
                <span className="grid size-12 place-items-center rounded-full bg-accent text-on-accent transition-transform group-hover:scale-105">
                  <Play className="size-5 translate-x-0.5 fill-current" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{showreelLabel(showreel)}</span>
                  <span className="block text-sm opacity-60">{showreel.title}</span>
                </span>
              </button>
            )}
          </div>

          <div className="space-y-3 text-sm">
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="block opacity-80 hover:opacity-100">{settings.email}</a>
            )}
            <div className="opacity-70 [&_a]:decoration-current/30">
              <SocialLinks socials={settings.socials} />
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0">
        <section id="trabajos" aria-labelledby="trabajos-title" className="scroll-mt-6 px-6 py-10 sm:px-10 sm:py-14">
          <h2 id="trabajos-title" className="font-wide text-2xl font-extrabold tracking-tight sm:text-4xl">
            Trabajos
          </h2>
          <WorkFilters filter={filter} className="mt-5" />
          {filter.visible.length === 0 ? (
            <EmptyWorks className="mt-10" />
          ) : (
            <ul className="mt-10 space-y-14">
              {filter.visible.map((project) => (
                <li key={project.id}>
                  <button type="button" onClick={() => onOpen(project)} className="group block w-full text-left focus-visible:outline-none">
                    <span className="viewfinder relative block overflow-hidden bg-letterbox">
                      <Thumb src={project.thumbnailUrl} alt=""
                        className="aspect-[3/2] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
                      <TypeBadge project={project} className="absolute bottom-3 left-3" />
                    </span>
                    <span className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <span className="text-xl font-semibold group-hover:text-accent-ink sm:text-2xl">{project.title}</span>
                      <WorkMeta project={project} className="text-muted" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        <AboutContact settings={settings} compact />
      </main>
    </div>
  );
}
