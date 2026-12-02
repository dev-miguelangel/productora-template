"use client";

import { useState } from "react";
import { Thumb } from "@/components/thumb";
import type { Project } from "@/types";

const ALL = "Todos";

interface PortfolioGridProps {
  projects: Project[];
  categories: string[];
  onOpen: (project: Project) => void;
}

export function PortfolioGrid({ projects, categories, onOpen }: PortfolioGridProps) {
  const [filter, setFilter] = useState(ALL);

  // Solo se ofrecen categorías con trabajos publicados.
  const counts = new Map<string, number>();
  for (const p of projects) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const used = [
    ...categories.filter((c) => counts.has(c)),
    ...[...counts.keys()].filter((c) => !categories.includes(c)),
  ];
  const active = filter === ALL || counts.has(filter) ? filter : ALL;
  const visible = active === ALL ? projects : projects.filter((p) => p.category === active);
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="trabajos" aria-labelledby="trabajos-title" className="scroll-mt-6 py-16 sm:py-24">
      <div className="mx-auto max-w-[110rem] px-4 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5">
          <h2 id="trabajos-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
            Trabajos
          </h2>
          {used.length > 1 && (
            <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-x-6 gap-y-2">
              {[ALL, ...used].map((category) => {
                const selected = active === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFilter(category)}
                    className={`border-b-2 pb-1 text-sm transition-colors sm:text-base ${
                      selected
                        ? "border-accent text-ink"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {category}
                    <sup className="tabular ml-1 text-[0.7em] text-muted">
                      {category === ALL ? projects.length : counts.get(category)}
                    </sup>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 text-muted">Pronto publicaremos nuestros trabajos aquí.</p>
        ) : active === ALL && featured.length > 0 ? (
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
            {visible.map((project) => (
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
      <span className="viewfinder block overflow-hidden bg-letterbox">
        <Thumb
          src={project.thumbnailUrl}
          alt=""
          className="aspect-video w-full object-cover transition-[transform,opacity] duration-500 group-hover:scale-[1.02] group-hover:opacity-90"
        />
      </span>
      <span className={`mt-4 block font-semibold group-hover:text-accent-ink ${large ? "text-xl sm:text-2xl" : "text-lg"}`}>
        {project.title}
      </span>
      <span className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
        {project.client && <span>{project.client}</span>}
        <span>{project.category}</span>
        <span className="tabular">{project.year}</span>
      </span>
    </button>
  );
}
