"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface PhotoGalleryProps {
  images: string[];
  title: string;
}

/**
 * Visor de un trabajo fotográfico: foto completa sin recortes, flechas,
 * teclado (← →), deslizar en el celular y tira de miniaturas.
 */
export function PhotoGallery({ images, title }: PhotoGalleryProps) {
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const stripRef = useRef<HTMLOListElement>(null);
  const total = images.length;

  const go = (delta: number) => setIndex((i) => (i + delta + total) % total);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % total);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + total) % total);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  // Mantiene visible la miniatura activa y precarga la siguiente foto.
  useEffect(() => {
    stripRef.current?.children[index]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (total > 1) new Image().src = images[(index + 1) % total];
  }, [index, images, total]);

  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="relative flex h-[calc(100dvh-17rem)] min-h-64 items-center justify-center"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- fotos en dominios arbitrarios */}
        <img
          key={images[index]}
          src={images[index]}
          alt={`${title}, foto ${index + 1} de ${total}`}
          className="max-h-full max-w-full object-contain motion-safe:animate-[fade-in_250ms_ease-out]"
        />
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Foto anterior"
              className="absolute top-1/2 left-0 -translate-y-1/2 rounded-full bg-black/50 p-2.5 hover:bg-black/80 sm:-left-14"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Foto siguiente"
              className="absolute top-1/2 right-0 -translate-y-1/2 rounded-full bg-black/50 p-2.5 hover:bg-black/80 sm:-right-14"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex items-center gap-4">
          <p className="tabular shrink-0 text-sm text-white/70" aria-live="polite">
            {index + 1} / {total}
          </p>
          <ol ref={stripRef} className="flex min-w-0 gap-2 overflow-x-auto pb-1" aria-label="Fotos del trabajo">
            {images.map((src, i) => (
              <li key={src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Ver foto ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`block overflow-hidden rounded-sm border-2 ${i === index ? "border-accent" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- miniaturas de dominios arbitrarios */}
                  <img src={src} alt="" loading="lazy" className="h-12 w-16 object-cover" />
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
