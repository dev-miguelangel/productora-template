"use client";

import { Thumb } from "@/components/thumb";
import type { Project } from "@/types";
import { EmptyWorks, TypeBadge, useWorkFilter, WorkFilters, WorkMeta } from "./layouts/shared";

interface PortfolioGridProps {
  projects: Project[];
  categories: string[];
  onOpen: (project: Project) => void;
}

/** Portafolio del diseño "Cine": destacados en dos columnas grandes y el resto en tres. */
export function PortfolioGrid({ projects, categories, onOpen }: PortfolioGridProps) {
  const filter = useWorkFilter(projects, categories);
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="trabajos" aria-labelledby="trabajos-title" className="scroll-mt-6 py-16 sm:py-24">
      <div className="mx-auto max-w-[110rem] px-4 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5">
          <h2 id="trabajos-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
            Trabajos
          </h2>
          <WorkFilters filter={filter} />
        </div>

        {filter.visible.length === 0 ? (
          <EmptyWorks className="mt-10" />
        ) : filter.unfiltered && featured.length > 0 ? (
          <>
            <ul className="mt-10 grid gap-x-6 gap-y-12 md:grid-cols-2">
              {featured.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} large onOpen={onOpen} />
                </li>
              ))}
            </ul>
            {rest.length > 0 && (
              <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((project) => (
                  <li key={project.id}>
                    <ProjectCard project={project} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filter.visible.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ProjectCard({ project, large = false, onOpen }: {
  project: Project;
  large?: boolean;
  onOpen: (project: Project) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="group block w-full text-left focus-visible:outline-none"
    >
      <span className="viewfinder relative block overflow-hidden bg-letterbox">
        <Thumb
          src={project.thumbnailUrl}
          alt=""
          className="aspect-video w-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-[1.02] group-hover:opacity-90"
        />
        <TypeBadge project={project} className="absolute bottom-3 left-3" />
      </span>
      <span className={`mt-4 block font-semibold group-hover:text-accent-ink ${large ? "text-xl sm:text-2xl" : "text-lg"}`}>
        {project.title}
      </span>
      <WorkMeta project={project} className="mt-1 text-muted" />
    </button>
  );
}
