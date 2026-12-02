"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { refreshPublicContent } from "@/app/actions";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Thumb } from "@/components/thumb";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { getDataProvider } from "@/lib/data";
import { LIMITS } from "@/lib/data/validation";
import { friendlyError } from "@/lib/errors";
import { isDemoMode } from "@/lib/mode";
import { parseYouTubeId, resolveBestThumbnail, youTubeThumbnail } from "@/lib/youtube";
import type { Project, ProjectInput } from "@/types";

interface ProjectFormProps {
  project: Project | null;
  nextOrder: number;
  onSaved: (message: string) => void;
  onCancel: () => void;
}

function initialInput(project: Project | null, category: string, nextOrder: number): ProjectInput {
  if (project) {
    const { title, client, category, youtubeUrl, thumbnailUrl, year, featured, order } = project;
    return { title, client, category, youtubeUrl, thumbnailUrl, year, featured, order };
  }
  return {
    title: "",
    client: "",
    category,
    youtubeUrl: "",
    thumbnailUrl: "",
    year: new Date().getFullYear(),
    featured: false,
    order: nextOrder,
  };
}

function isAutoThumbnail(url: string): boolean {
  return url === "" || url.startsWith("https://img.youtube.com/vi/");
}

export function ProjectForm({ project, nextOrder, onSaved, onCancel }: ProjectFormProps) {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState<ProjectInput>(() =>
    initialInput(project, settings.categories[0] ?? "", nextOrder),
  );
  const [customCover, setCustomCover] = useState(() => !isAutoThumbnail(form.thumbnailUrl));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const videoId = parseYouTubeId(form.youtubeUrl);
  const urlError = form.youtubeUrl.trim() && !videoId
    ? "No reconocemos esa URL. Usa un enlace de youtube.com/watch, youtu.be o shorts."
    : undefined;

  // Portada automática: se muestra hqdefault al instante y luego la mejor
  // resolución disponible del video.
  const [resolved, setResolved] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => {
    if (customCover || !videoId) return;
    let active = true;
    void resolveBestThumbnail(videoId).then((url) => {
      if (active) setResolved({ id: videoId, url });
    });
    return () => {
      active = false;
    };
  }, [videoId, customCover]);

  const thumbnailUrl = customCover
    ? form.thumbnailUrl
    : videoId
      ? resolved?.id === videoId
        ? resolved.url
        : youTubeThumbnail(videoId, "hqdefault")
      : "";

  function set<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const provider = await getDataProvider();
      await provider.saveProject({ ...form, thumbnailUrl }, project?.id);
      if (!isDemoMode) await refreshPublicContent();
      onSaved(project ? "Proyecto actualizado" : "Proyecto agregado");
    } catch (err) {
      setError(friendlyError(err));
      setSaving(false);
    }
  }

  const categories = settings.categories.includes(form.category) || !form.category
    ? settings.categories
    : [...settings.categories, form.category];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 p-5">
      <Field label="URL del video en YouTube" error={urlError}
        hint={videoId ? <span className="inline-flex items-center gap-1"><CheckCircle2 className="size-3.5 text-emerald-600" aria-hidden />Video reconocido</span> : "Pega el enlace del video: la portada se obtiene sola."}>
        {(p) => (
          <Input {...p} type="url" autoFocus placeholder="https://youtu.be/…" value={form.youtubeUrl}
            aria-invalid={Boolean(urlError)} onChange={(e) => set("youtubeUrl", e.target.value)} />
        )}
      </Field>

      <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
        <div className="aspect-video overflow-hidden rounded-md border border-line bg-letterbox">
          {thumbnailUrl ? (
            <Thumb src={thumbnailUrl} alt="Vista previa de la portada" className="size-full object-cover" />
          ) : (
            <p className="grid size-full place-items-center px-4 text-center text-xs text-white/60">
              La portada aparece al pegar el video
            </p>
          )}
        </div>
        <div className="grid content-start gap-3">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={customCover} className="size-4 accent-[var(--accent)]"
              onChange={(e) => {
                setCustomCover(e.target.checked);
                set("thumbnailUrl", e.target.checked && !isAutoThumbnail(project?.thumbnailUrl ?? "") ? project?.thumbnailUrl ?? "" : "");
              }} />
            Usar una portada personalizada
          </label>
          {customCover && (
            <Field label="URL de la portada" hint="Imagen horizontal 16:9, idealmente 1280×720 o más.">
              {(p) => (
                <Input {...p} type="url" placeholder="https://" value={form.thumbnailUrl}
                  onChange={(e) => set("thumbnailUrl", e.target.value)} />
              )}
            </Field>
          )}
        </div>
      </div>

      <Field label="Título">
        {(p) => (
          <Input {...p} required maxLength={LIMITS.title} value={form.title}
            onChange={(e) => set("title", e.target.value)} />
        )}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Cliente">
          {(p) => (
            <Input {...p} maxLength={LIMITS.client} value={form.client}
              onChange={(e) => set("client", e.target.value)} />
          )}
        </Field>
        <Field label="Categoría">
          {(p) => (
            <Select {...p} value={form.category} onChange={(e) => set("category", e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Año">
          {(p) => (
            <Input {...p} type="number" inputMode="numeric" min={LIMITS.minYear} max={LIMITS.maxYear}
              value={Number.isNaN(form.year) ? "" : form.year}
              onChange={(e) => set("year", e.target.valueAsNumber)} />
          )}
        </Field>
        <label className="flex items-center gap-2 self-end pb-2.5 text-sm">
          <input type="checkbox" checked={form.featured} className="size-4 accent-[var(--accent)]"
            onChange={(e) => set("featured", e.target.checked)} />
          Destacar en la portada
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving || !videoId || !form.title.trim()}>
          {saving && <Loader2 className="animate-spin" aria-hidden />}
          {project ? "Guardar cambios" : "Agregar proyecto"}
        </Button>
      </div>
    </form>
  );
}
