"use client";

import { Check, Link2, MessageCircle, Share2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { youTubeEmbedUrl } from "@/lib/youtube";
import type { Project } from "@/types";
import { PhotoGallery } from "./photo-gallery";

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export function projectShareUrl(id: string): string {
  return `${window.location.origin}/?proyecto=${encodeURIComponent(id)}`;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (project && !dialog.open) dialog.showModal();
    if (!project && dialog.open) dialog.close();
  }, [project]);

  return (
    <dialog
      ref={ref}
      aria-label={project ? `${project.type === "photo" ? "Fotos" : "Video"}: ${project.title}` : "Trabajo"}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
    >
      {project && <ModalBody project={project} onClose={onClose} />}
    </dialog>
  );
}

function ModalBody({ project, onClose }: { project: Project; onClose: () => void }) {
  const isPhoto = project.type === "photo";
  // El video se ajusta a 16:9 según el alto disponible; la galería usa todo el ancho.
  const width = isPhoto ? "max-w-6xl" : "max-w-[calc((100dvh-15rem)*16/9)]";
  return (
    <div
      className="mx-auto flex min-h-full max-w-6xl flex-col justify-center gap-6 px-4 py-14 sm:px-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={isPhoto ? "Cerrar galería" : "Cerrar video"}
        className="fixed top-4 right-4 rounded-full bg-white/10 p-2.5 hover:bg-white/20 sm:top-6 sm:right-6"
      >
        <X className="size-5" aria-hidden />
      </button>

      {isPhoto ? (
        <div className={`mx-auto w-full ${width}`}>
          <PhotoGallery key={project.id} images={project.images} title={project.title} />
        </div>
      ) : (
        <div className={`mx-auto aspect-video w-full ${width} bg-black`}>
          <iframe
            key={project.youtubeId}
            src={youTubeEmbedUrl(project.youtubeId)}
            title={project.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="size-full"
          />
        </div>
      )}

      <div className={`mx-auto flex w-full ${width} flex-wrap items-end justify-between gap-6`}>
        <div>
          <h2 className="font-wide text-2xl font-extrabold tracking-tight sm:text-4xl">{project.title}</h2>
          <p className="mt-2 flex flex-wrap gap-x-4 text-white/70">
            {project.client && <span>{project.client}</span>}
            <span>{project.category}</span>
            <span className="tabular">{project.year}</span>
          </p>
        </div>
        <ShareButtons project={project} />
      </div>
    </div>
  );
}

function ShareButtons({ project }: { project: Project }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    // navigator solo existe en el navegador; se consulta tras montar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanShare(typeof navigator.share === "function");
  }, []);

  const url = projectShareUrl(project.id);
  const text = `${project.title}${project.client ? ` para ${project.client}` : ""}`;

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const button =
    "inline-flex h-10 items-center gap-2 rounded-md border border-white/20 px-3.5 text-sm hover:border-white/50 [&_svg]:size-4";

  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={() => void copy()} className={button}>
        {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
        {copied ? "Enlace copiado" : "Copiar enlace"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={button}
      >
        <MessageCircle aria-hidden />
        WhatsApp
      </a>
      {canShare && (
        <button
          type="button"
          onClick={() => void navigator.share({ title: project.title, text, url }).catch(() => {})}
          className={button}
        >
          <Share2 aria-hidden />
          Compartir
        </button>
      )}
    </div>
  );
}
