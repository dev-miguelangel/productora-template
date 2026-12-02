"use client";

import { useState, type ComponentProps, type SyntheticEvent } from "react";

/**
 * Miniatura con respaldo: si YouTube no tiene `maxresdefault` responde con un
 * placeholder gris de 120×90 (o un error), y se cambia a `hqdefault`.
 */
export function Thumb({ src, alt, onLoad, onError, ...props }: ComponentProps<"img"> & { src: string }) {
  const [current, setCurrent] = useState(src);
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setCurrent(src);
  }

  const fallback = current.includes("/maxresdefault.")
    ? current.replace("/maxresdefault.", "/hqdefault.")
    : null;

  function handleLoad(event: SyntheticEvent<HTMLImageElement>) {
    if (fallback && event.currentTarget.naturalWidth <= 120) setCurrent(fallback);
    onLoad?.(event);
  }

  function handleError(event: SyntheticEvent<HTMLImageElement>) {
    if (fallback) setCurrent(fallback);
    onError?.(event);
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- portadas de dominios arbitrarios
    <img
      src={current}
      alt={alt}
      loading="lazy"
      decoding="async"
      onLoad={handleLoad}
      onError={handleError}
      {...props}
    />
  );
}
