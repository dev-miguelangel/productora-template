"use client";

import { Images, Play } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { Project, ProjectType, SiteSettings } from "@/types";

/** Lo que recibe cada diseño de la landing. */
export interface LayoutProps {
  settings: SiteSettings;
  projects: Project[];
  showreel: Project | null;
  onOpen: (project: Project) => void;
}

const ALL = "Todos";

export type TypeFilter = "all" | ProjectType;

/**
 * Filtro del portafolio (tipo + categoría) compartido por todos los diseños,
 * para que solo cambie la forma de mostrar los trabajos.
 */
export function useWorkFilter(projects: Project[], categories: string[]) {
  const [category, setCategory] = useState(ALL);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

  // El filtro por tipo solo aparece si hay videos y fotos publicados.
  const hasBothTypes =
    projects.some((p) => p.type === "video") && projects.some((p) => p.type === "photo");
  const activeType = hasBothTypes ? typeFilter : "all";
  const byType = activeType === "all" ? projects : projects.filter((p) => p.type === activeType);

  // Solo se ofrecen categorías con trabajos publicados (dentro del tipo elegido).
  const counts = new Map<string, number>();
  for (const p of byType) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const usedCategories = [
    ...categories.filter((c) => counts.has(c)),
    ...[...counts.keys()].filter((c) => !categories.includes(c)),
  ];
  const activeCategory = category === ALL || counts.has(category) ? category : ALL;
  const visible =
    activeCategory === ALL ? byType : byType.filter((p) => p.category === activeCategory);

  return {
    visible,
    total: byType.length,
    counts,
    usedCategories,
    activeCategory,
    setCategory,
    activeType,
    setTypeFilter,
    hasBothTypes,
    /** true si no hay ningún filtro aplicado. */
    unfiltered: activeCategory === ALL && activeType === "all",
  };
}

export type WorkFilter = ReturnType<typeof useWorkFilter>;

const TYPE_FILTERS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Todo" },
  { value: "video", label: "Video" },
  { value: "photo", label: "Fotografía" },
];

/** Controles de filtro. `tone="inverted"` para fondos oscuros fijos. */
export function WorkFilters({ filter, tone = "default", className = "" }: {
  filter: WorkFilter;
  tone?: "default" | "inverted";
  className?: string;
}) {
  const inv = tone === "inverted";
  const muted = inv ? "text-white/60 hover:text-white" : "text-muted hover:text-ink";
  const strong = inv ? "text-white" : "text-ink";
  return (
    <div className={`flex flex-wrap items-center gap-x-8 gap-y-4 ${className}`}>
      {filter.hasBothTypes && (
        <div
          role="group"
          aria-label="Filtrar por tipo"
          className={`inline-flex rounded-full border p-1 text-sm ${inv ? "border-white/25" : "border-line"}`}
        >
          {TYPE_FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter.activeType === value}
              onClick={() => filter.setTypeFilter(value)}
              className={`rounded-full px-3 py-1 transition-colors ${
                filter.activeType === value
                  ? inv
                    ? "bg-white text-black"
                    : "bg-ink text-canvas"
                  : muted
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {filter.usedCategories.length > 1 && (
        <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-x-6 gap-y-2">
          {[ALL, ...filter.usedCategories].map((category) => {
            const selected = filter.activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => filter.setCategory(category)}
                className={`border-b-2 pb-1 text-sm transition-colors sm:text-base ${
                  selected ? `border-accent ${strong}` : `border-transparent ${muted}`
                }`}
              >
                {category}
                <sup className={`tabular ml-1 text-[0.7em] ${inv ? "text-white/50" : "text-muted"}`}>
                  {category === ALL ? filter.total : filter.counts.get(category)}
                </sup>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Marca "Video" o "N fotos" sobre la imagen de un trabajo. */
export function TypeBadge({ project, className = "" }: { project: Project; className?: string }) {
  const isPhoto = project.type === "photo";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white ${className}`}
    >
      {isPhoto ? <Images className="size-3.5" aria-hidden /> : <Play className="size-3.5 fill-current" aria-hidden />}
      {isPhoto ? `${project.images.length} fotos` : "Video"}
    </span>
  );
}

/** Cliente, categoría y año. */
export function WorkMeta({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <span className={`flex flex-wrap gap-x-4 text-sm ${className}`}>
      {project.client && <span>{project.client}</span>}
      <span>{project.category}</span>
      <span className="tabular">{project.year}</span>
    </span>
  );
}

export function EmptyWorks({ className = "" }: { className?: string }) {
  return <p className={`text-muted ${className}`}>Pronto publicaremos nuestros trabajos aquí.</p>;
}

/**
 * Tamaño del nombre para que su palabra más larga quepa en el espacio
 * disponible, sea cual sea el nombre de la productora. Cada diseño define el
 * ancho con la variable CSS `--fit-w` y el máximo con `--fit-max`.
 * `perChar`: ancho aproximado de una letra en em (Archivo extendida ≈ 0,72).
 */
export function fitTitleStyle(name: string, perChar = 0.72): CSSProperties {
  const longest = Math.max(6, ...name.split(/\s+/).map((w) => w.length));
  return {
    fontSize: `clamp(2rem, calc(var(--fit-w) / ${(longest * perChar).toFixed(2)}), var(--fit-max))`,
  };
}

/** Texto del botón principal según el tipo del trabajo destacado. */
export function showreelLabel(project: Project): string {
  return project.type === "photo" ? "Ver fotos" : "Ver showreel";
}
