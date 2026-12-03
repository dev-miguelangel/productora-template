import { Images, Play } from "lucide-react";
import { Thumb } from "@/components/thumb";
import type { Project, SiteSettings } from "@/types";

interface HeroProps {
  settings: SiteSettings;
  showreel: Project | null;
  onPlay: (project: Project) => void;
}

/**
 * El nombre debe caber en una línea sea cual sea su largo: el tamaño se
 * calcula por cantidad de caracteres (Archivo extendido ≈ 0,72em por letra).
 */
function titleSize(name: string): string {
  const chars = Math.max(name.length, 6);
  return `clamp(2rem, min(13vw, calc((100vw - 4rem) / ${(chars * 0.72).toFixed(2)})), 11rem)`;
}

/**
 * Portada en formato cine 2.39:1 con franjas negras (letterbox). El nombre
 * de la productora ocupa la franja inferior y muerde el borde del cuadro.
 */
export function Hero({ settings, showreel, onPlay }: HeroProps) {
  return (
    <section aria-label="Portada" className="bg-letterbox text-white">
      <div className="mx-auto max-w-[110rem] px-4 pt-20 sm:px-8 sm:pt-24">
        <div
          onClick={showreel ? () => onPlay(showreel) : undefined}
          className={`relative aspect-[4/3] overflow-hidden bg-neutral-900 sm:aspect-[2.39/1] motion-safe:animate-[open-frame_1.1s_cubic-bezier(0.7,0,0.2,1)_both] ${showreel ? "cursor-pointer" : ""}`}
        >
          {showreel && (
            <Thumb
              src={showreel.thumbnailUrl}
              alt=""
              loading="eager"
              fetchPriority="high"
              className="size-full object-cover opacity-85"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      </div>

      <div className="mx-auto max-w-[110rem] px-4 pb-10 sm:px-8 sm:pb-14">
        <h1
          style={{ fontSize: titleSize(settings.siteName) }}
          className="font-wide relative -mt-[0.42em] leading-[0.9] font-extrabold tracking-[-0.02em] whitespace-nowrap text-white motion-safe:animate-[reveal-title_1s_0.5s_cubic-bezier(0.2,0.7,0.2,1)_both]"
        >
          {settings.siteName}
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          {settings.tagline && (
            <p className="max-w-xl text-lg text-white/75 sm:text-xl">{settings.tagline}</p>
          )}
          {showreel && (
            <button
              type="button"
              onClick={() => onPlay(showreel)}
              className="group flex items-center gap-3 text-left"
            >
              <span className="grid size-12 place-items-center rounded-full bg-accent text-on-accent transition-transform group-hover:scale-105 sm:size-14">
                {showreel.type === "photo" ? (
                  <Images className="size-5" aria-hidden />
                ) : (
                  <Play className="size-5 translate-x-0.5 fill-current" aria-hidden />
                )}
              </span>
              <span>
                <span className="block font-semibold">
                  {showreel.type === "photo" ? "Ver fotos" : "Ver showreel"}
                </span>
                <span className="block text-sm text-white/65">
                  {showreel.title}
                  {showreel.client && showreel.client !== showreel.title ? `, ${showreel.client}` : ""}
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
