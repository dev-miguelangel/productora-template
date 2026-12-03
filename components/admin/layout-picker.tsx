"use client";

import { ExternalLink } from "lucide-react";
import { LAYOUT_DESCRIPTIONS, LAYOUT_NAMES } from "@/components/public/layouts/names";
import { LANDING_LAYOUTS, type LandingLayout } from "@/types";

/** Esquema en miniatura de cada diseño (decorativo: el nombre y la descripción lo explican). */
function Schematic({ layout }: { layout: LandingLayout }) {
  const block = "rounded-[2px] bg-muted/35";
  const image = "rounded-[2px] bg-muted/60";
  switch (layout) {
    case "cinema":
      return (
        <div className="flex size-full flex-col bg-black p-1.5">
          <div className="h-[14%]" />
          <div className={`${image} h-[48%]`} />
          <div className="mt-[-6%] h-[12%] w-3/4 rounded-[2px] bg-white/85" />
          <div className="mt-auto grid h-[16%] grid-cols-3 gap-1">
            <div className={image} /><div className={image} /><div className={image} />
          </div>
        </div>
      );
    case "bento":
      return (
        <div className="grid size-full grid-cols-4 grid-rows-3 gap-1 p-1.5">
          <div className={`${block} col-span-2 row-span-2`} />
          <div className={`${image} col-span-2 row-span-2`} />
          <div className={`${block} col-span-2`} />
          <div className={block} />
          <div className="rounded-[2px] bg-accent" />
        </div>
      );
    case "split":
      return (
        <div className="grid size-full grid-cols-[5fr_7fr]">
          <div className="flex flex-col justify-end gap-1 bg-ink p-1.5">
            <div className="h-2 w-4/5 rounded-[2px] bg-canvas/80" />
            <div className="h-1 w-1/2 rounded-[2px] bg-canvas/40" />
          </div>
          <div className="flex flex-col gap-1 p-1.5">
            <div className={`${image} h-1/2`} />
            <div className={`${image} h-1/2`} />
          </div>
        </div>
      );
    case "masonry":
      return (
        <div className="grid size-full grid-cols-3 gap-1 p-1.5">
          {[["h-[55%]", "h-[40%]"], ["h-[30%]", "h-[65%]"], ["h-[70%]", "h-[25%]"]].map((col, i) => (
            <div key={i} className="flex flex-col gap-1">
              {col.map((h, j) => <div key={j} className={`${image} ${h}`} />)}
            </div>
          ))}
        </div>
      );
    case "fullbleed":
      return (
        <div className="relative size-full bg-muted/60">
          <div className="absolute inset-x-1.5 bottom-1.5 space-y-1">
            <div className="h-2.5 w-2/3 rounded-[2px] bg-white/85" />
            <div className="h-1 w-1/3 rounded-[2px] bg-white/50" />
          </div>
        </div>
      );
    case "editorial":
      return (
        <div className="grid size-full grid-cols-12 grid-rows-[auto_1fr] gap-1 p-1.5">
          <div className="col-span-9 h-3.5 rounded-[2px] bg-ink/80" />
          <div className="col-span-3 h-1 self-end rounded-[2px] bg-muted/50" />
          <div className="col-span-3 col-start-1 h-1 self-end rounded-[2px] bg-accent" />
          <div className={`${image} col-span-8 col-start-5`} />
        </div>
      );
  }
}

export function LayoutPicker({ value, onChange }: {
  value: LandingLayout;
  onChange: (layout: LandingLayout) => void;
}) {
  return (
    <fieldset>
      <legend className="sr-only">Diseño de la portada</legend>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {LANDING_LAYOUTS.map((layout) => {
          const selected = layout === value;
          return (
            <label
              key={layout}
              className={`flex cursor-pointer flex-col overflow-hidden rounded-lg border bg-surface has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                selected ? "border-accent ring-1 ring-accent" : "border-line hover:border-muted"
              }`}
            >
              <input
                type="radio"
                name="landing-layout"
                value={layout}
                checked={selected}
                onChange={() => onChange(layout)}
                className="sr-only"
              />
              <span aria-hidden className="block aspect-[16/10] border-b border-line bg-canvas">
                <Schematic layout={layout} />
              </span>
              <span className="flex flex-1 flex-col gap-1 p-3">
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium">{LAYOUT_NAMES[layout]}</span>
                  {selected && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent-ink">Elegido</span>}
                </span>
                <span className="text-xs leading-relaxed text-muted">{LAYOUT_DESCRIPTIONS[layout]}</span>
                <a
                  href={`/?diseno=${layout}`}
                  target="_blank"
                  rel="noopener"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-auto inline-flex items-center gap-1 pt-2 text-xs text-accent-ink underline underline-offset-2"
                >
                  Vista previa
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
