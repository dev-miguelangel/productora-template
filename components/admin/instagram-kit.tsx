"use client";

import { Check, Copy, Download, ExternalLink, Loader2, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { buildCaption, toHashtag } from "@/lib/instagram/caption";
import {
  canvasToBlob,
  IG_FORMATS,
  loadCoverImage,
  loadIgFonts,
  renderIgCard,
  type IgFormat,
} from "@/lib/instagram/canvas";
import type { Project } from "@/types";

const FORMAT_ORDER: IgFormat[] = ["story", "reel", "square", "portrait"];

export function InstagramKit({ project }: { project: Project }) {
  const { settings } = useSiteSettings();
  const toast = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<IgFormat>("story");
  const [cover, setCover] = useState<HTMLImageElement | null | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [sharing, setSharing] = useState(false);

  const caption = buildCaption(
    project,
    settings,
    typeof window === "undefined" ? "" : `${window.location.origin}/?proyecto=${project.id}`,
  );
  const fileName = `${toHashtag(settings.siteName)}-${toHashtag(project.title)}-${format}.jpg`;

  // Carga portada y fuentes una vez por proyecto.
  useEffect(() => {
    let active = true;
    void Promise.all([loadCoverImage(project), loadIgFonts()]).then(([image]) => {
      if (active) setCover(image);
    });
    return () => {
      active = false;
    };
  }, [project]);

  // Redibuja al cambiar formato o cuando la portada está lista.
  useEffect(() => {
    if (cover === undefined || !canvasRef.current) return;
    renderIgCard(canvasRef.current, { format, project, settings, image: cover });
  }, [cover, format, project, settings]);

  useEffect(() => {
    const probe = new File([""], "x.jpg", { type: "image/jpeg" });
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capacidad del navegador
    setCanShareFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
  }, []);

  async function copyCaption() {
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function download() {
    if (!canvasRef.current) return;
    const blob = await canvasToBlob(canvasRef.current);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Imagen descargada");
  }

  async function share() {
    if (!canvasRef.current) return;
    setSharing(true);
    try {
      // Instagram no recibe el texto por el menú de compartir: se copia antes.
      await navigator.clipboard.writeText(caption).catch(() => undefined);
      const blob = await canvasToBlob(canvasRef.current);
      const file = new File([blob], fileName, { type: "image/jpeg" });
      await navigator.share({ files: [file] });
      toast("Texto copiado: pégalo al publicar");
    } catch (err) {
      if ((err as Error).name !== "AbortError") toast("No se pudo abrir el menú de compartir", "error");
    } finally {
      setSharing(false);
    }
  }

  const spec = IG_FORMATS[format];

  return (
    <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,17rem)_1fr]">
      <div className="flex flex-col items-center gap-3">
        <div
          className="relative w-full overflow-hidden rounded-md border border-line bg-letterbox"
          style={{ aspectRatio: `${spec.width} / ${spec.height}` }}
        >
          <canvas ref={canvasRef} className="size-full" aria-label={`Vista previa: ${spec.label} ${spec.ratio}`} role="img" />
          {cover === undefined && (
            <div className="absolute inset-0 grid place-items-center text-white/70">
              <Loader2 className="size-6 animate-spin" aria-label="Preparando imagen" />
            </div>
          )}
        </div>
        <p className="tabular text-xs text-muted">
          {spec.width} × {spec.height} px
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <fieldset>
          <legend className="text-sm font-medium">Formato</legend>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FORMAT_ORDER.map((key) => {
              const f = IG_FORMATS[key];
              const selected = key === format;
              return (
                <label
                  key={key}
                  className={`flex cursor-pointer flex-col rounded-md border px-3 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                    selected ? "border-accent bg-accent/10" : "border-line hover:border-muted"
                  }`}
                >
                  <input type="radio" name="ig-format" className="sr-only" checked={selected} onChange={() => setFormat(key)} />
                  <span className="font-medium">{f.label}</span>
                  <span className="tabular text-xs text-muted">{f.ratio}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="ig-caption" className="text-sm font-medium">
              Texto para la publicación
            </label>
            <Button size="sm" variant="secondary" onClick={() => void copyCaption()}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              {copied ? "Copiado" : "Copiar texto"}
            </Button>
          </div>
          <Textarea id="ig-caption" readOnly rows={9} value={caption} className="text-xs" />
        </div>

        <div className="flex flex-wrap gap-2">
          {canShareFiles && (
            <Button onClick={() => void share()} disabled={cover === undefined || sharing}>
              {sharing ? <Loader2 className="animate-spin" aria-hidden /> : <Share2 aria-hidden />}
              Compartir en Instagram
            </Button>
          )}
          <Button
            variant={canShareFiles ? "secondary" : "primary"}
            onClick={() => void download()}
            disabled={cover === undefined}
          >
            <Download aria-hidden />
            Descargar imagen
          </Button>
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("ghost")}
          >
            <ExternalLink aria-hidden />
            Abrir Instagram
          </a>
        </div>
        {!project.visible && (
          <p role="status" className="rounded-md border border-accent/40 bg-accent/10 p-3 text-sm">
            Este trabajo está oculto: el enlace del texto no funcionará hasta que lo hagas visible.
          </p>
        )}
        <p className="text-xs text-muted">
          {canShareFiles
            ? "En el celular, Compartir abre el menú del sistema: elige Instagram y luego Historia, Reel o Feed. El texto queda copiado para pegarlo."
            : "Descarga la imagen, copia el texto y súbelos desde Instagram. Para Reels, usa la imagen como portada del video."}
        </p>
      </div>
    </div>
  );
}
