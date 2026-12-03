"use client";

import { Images, Play } from "lucide-react";
import { useState } from "react";
import { Thumb } from "@/components/thumb";
import type { Project, ProjectType } from "@/types";

const ALL = "Todos";

type TypeFilter = "all" | ProjectType;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Todo" },
  { value: "video", label: "Video" },
  { value: "photo", label: "Fotografía" },
];

interface PortfolioGridProps {
  projects: Project[];
  categories: string[];
  onOpen: (project: Project) => void;
}

export function PortfolioGrid({ projects, categories, onOpen }: PortfolioGridProps) {
  const [filter, setFilter] = useState(ALL);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  // El filtro por tipo solo tiene sentido si hay videos y fotos publicados.
  const hasBothTypes =
    projects.some((p) => p.type === "video") && projects.some((p) => p.type === "photo");
  const activeType = hasBothTypes ? typeFilter : "all";
  const byType = activeType === "all" ? projects : projects.filter((p) => p.type === activeType);

  // Solo se ofrecen categorías con trabajos publicados (dentro del tipo elegido).
  const counts = new Map<string, number>();
  for (const p of byType) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const used = [
    ...categories.filter((c) => counts.has(c)),
    ...[...counts.keys()].filter((c) => !categories.includes(c)),
  ];
  const active = filter === ALL || counts.has(filter) ? filter : ALL;
  const visible = active === ALL ? byType : byType.filter((p) => p.category === active);
  const showFeatured = active === ALL && activeType === "all";
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section id="trabajos" aria-labelledby="trabajos-title" className="scroll-mt-6 py-16 sm:py-24">
      <div className="mx-auto max-w-[110rem] px-4 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-5">
          <h2 id="trabajos-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
            Trabajos
          </h2>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {hasBothTypes && (
              <div role="group" aria-label="Filtrar por tipo" className="inline-flex rounded-full border border-line p-1 text-sm">
                {TYPE_FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={activeType === value}
                    onClick={() => setTypeFilter(value)}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      activeType === value ? "bg-ink text-canvas" : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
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
                        {category === ALL ? byType.length : counts.get(category)}
                      </sup>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="mt-10 text-muted">Pronto publicaremos nuestros trabajos aquí.</p>
        ) : showFeatured && featured.length > 0 ? (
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
  const isPhoto = project.type === "photo";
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
        {/* Identifica el tipo de trabajo sin depender solo del texto. */}
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white">
          {isPhoto ? <Images className="size-3.5" aria-hidden /> : <Play className="size-3.5 fill-current" aria-hidden />}
          {isPhoto ? `${project.images.length} fotos` : "Video"}
        </span>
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
