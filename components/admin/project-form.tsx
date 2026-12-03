"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  Images,
  ImageOff,
  Loader2,
  Plus,
  Star,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { refreshPublicContent } from "@/app/actions";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Thumb } from "@/components/thumb";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { getDataProvider } from "@/lib/data";
import { LIMITS, splitImageUrls, toProjectInput } from "@/lib/data/validation";
import { friendlyError } from "@/lib/errors";
import { isDemoMode } from "@/lib/mode";
import { parseYouTubeId, resolveBestThumbnail, youTubeThumbnail } from "@/lib/youtube";
import type { Project, ProjectInput, ProjectType } from "@/types";

interface ProjectFormProps {
  project: Project | null;
  nextOrder: number;
  onSaved: (message: string) => void;
  onCancel: () => void;
}

function initialInput(project: Project | null, category: string, nextOrder: number): ProjectInput {
  if (project) return toProjectInput(project);
  return {
    type: "video",
    title: "",
    client: "",
    category,
    youtubeUrl: "",
    thumbnailUrl: "",
    images: [],
    year: new Date().getFullYear(),
    featured: false,
    visible: true,
    order: nextOrder,
  };
}

function isAutoThumbnail(url: string): boolean {
  return url === "" || url.startsWith("https://img.youtube.com/vi/");
}

type SetField = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) => void;

const TYPES: { value: ProjectType; label: string; icon: typeof Clapperboard }[] = [
  { value: "video", label: "Video", icon: Clapperboard },
  { value: "photo", label: "Fotografía", icon: Images },
];

export function ProjectForm({ project, nextOrder, onSaved, onCancel }: ProjectFormProps) {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState<ProjectInput>(() =>
    initialInput(project, settings.categories[0] ?? "", nextOrder),
  );
  const [customCover, setCustomCover] = useState(
    () => form.type === "video" && !isAutoThumbnail(form.thumbnailUrl),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set: SetField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const videoId = form.type === "video" ? parseYouTubeId(form.youtubeUrl) : null;

  // Portada automática del video: hqdefault al instante y luego la mejor resolución.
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

  const videoThumbnail = customCover
    ? form.thumbnailUrl
    : videoId
      ? resolved?.id === videoId
        ? resolved.url
        : youTubeThumbnail(videoId, "hqdefault")
      : "";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const provider = await getDataProvider();
      const input = form.type === "video" ? { ...form, thumbnailUrl: videoThumbnail } : form;
      await provider.saveProject(input, project?.id);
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

  const ready = form.title.trim() && (form.type === "video" ? videoId : form.images.length > 0);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 p-5">
      <fieldset>
        <legend className="text-sm font-medium">Tipo de trabajo</legend>
        <div className="mt-2 inline-flex rounded-md border border-line bg-surface p-1">
          {TYPES.map(({ value, label, icon: Icon }) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center gap-2 rounded px-3 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                form.type === value ? "bg-ink text-canvas" : "text-muted hover:text-ink"
              }`}
            >
              <input
                type="radio"
                name="project-type"
                value={value}
                className="sr-only"
                checked={form.type === value}
                onChange={() => {
                  set("type", value);
                  set("thumbnailUrl", "");
                  setCustomCover(false);
                  // En un trabajo nuevo, sugiere la categoría de fotografía si existe.
                  const photoCategory = settings.categories.find((c) => /fotogr/i.test(c));
                  if (!project && value === "photo" && photoCategory) set("category", photoCategory);
                  if (!project && value === "video" && form.category === photoCategory) {
                    set("category", settings.categories[0] ?? "");
                  }
                }}
              />
              <Icon className="size-4" aria-hidden />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {form.type === "video" ? (
        <VideoFields
          form={form}
          set={set}
          videoId={videoId}
          thumbnailUrl={videoThumbnail}
          customCover={customCover}
          onCustomCover={(checked) => {
            setCustomCover(checked);
            const previous = project?.thumbnailUrl ?? "";
            set("thumbnailUrl", checked && !isAutoThumbnail(previous) ? previous : "");
          }}
        />
      ) : (
        <PhotoFields form={form} set={set} />
      )}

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
        <div className="flex flex-col justify-end gap-2 pb-1 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.visible} className="size-4 accent-[var(--accent)]"
              onChange={(e) => set("visible", e.target.checked)} />
            Visible en el sitio
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.featured} className="size-4 accent-[var(--accent)]"
              onChange={(e) => set("featured", e.target.checked)} />
            Destacar en la portada
          </label>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving || !ready}>
          {saving && <Loader2 className="animate-spin" aria-hidden />}
          {project ? "Guardar cambios" : "Agregar proyecto"}
        </Button>
      </div>
    </form>
  );
}

function VideoFields({ form, set, videoId, thumbnailUrl, customCover, onCustomCover }: {
  form: ProjectInput;
  set: SetField;
  videoId: string | null;
  thumbnailUrl: string;
  customCover: boolean;
  onCustomCover: (checked: boolean) => void;
}) {
  const urlError = form.youtubeUrl.trim() && !videoId
    ? "No reconocemos esa URL. Usa un enlace de youtube.com/watch, youtu.be o shorts."
    : undefined;

  return (
    <>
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
              onChange={(e) => onCustomCover(e.target.checked)} />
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
    </>
  );
}

function PhotoFields({ form, set }: { form: ProjectInput; set: SetField }) {
  const [pending, setPending] = useState("");
  const [broken, setBroken] = useState<string[]>([]);
  const [addError, setAddError] = useState<string | null>(null);
  const images = form.images;
  const cover = form.thumbnailUrl || images[0] || "";
  const space = LIMITS.maxImages - images.length;

  function add() {
    const urls = splitImageUrls(pending);
    const invalid = urls.filter((u) => !/^https?:\/\/\S+$/.test(u) || u.length > LIMITS.url);
    if (invalid.length > 0) {
      setAddError(`Estos enlaces no son URLs válidas: ${invalid.slice(0, 3).join(", ")}${invalid.length > 3 ? "…" : ""}`);
      return;
    }
    const fresh = urls.filter((u) => !images.includes(u));
    if (fresh.length > space) {
      setAddError(`Caben ${space} fotos más (máximo ${LIMITS.maxImages} por trabajo).`);
      return;
    }
    setAddError(null);
    set("images", [...images, ...fresh]);
    setPending("");
  }

  function move(index: number, delta: -1 | 1) {
    const next = [...images];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    set("images", next);
  }

  function remove(url: string) {
    set("images", images.filter((u) => u !== url));
    if (form.thumbnailUrl === url) set("thumbnailUrl", "");
    setBroken((b) => b.filter((u) => u !== url));
  }

  return (
    <div className="grid gap-4">
      <Field
        label="Agregar fotos"
        error={addError ?? undefined}
        hint="Pega enlaces directos a las imágenes, uno por línea. Sirven tu propio sitio, Cloudinary o ImgBB; los enlaces para compartir de Google Drive o Google Fotos no muestran la imagen."
      >
        {(p) => (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
            <Textarea {...p} rows={3} spellCheck={false} className="min-h-0 font-mono text-xs"
              placeholder={"https://…/foto-1.jpg\nhttps://…/foto-2.jpg"}
              value={pending} onChange={(e) => setPending(e.target.value)} />
            <Button variant="secondary" onClick={add} disabled={!pending.trim() || space <= 0}>
              <Plus aria-hidden />
              Agregar
            </Button>
          </div>
        )}
      </Field>

      {images.length === 0 ? (
        <p className="rounded-md border border-dashed border-line p-6 text-center text-sm text-muted">
          Aún no hay fotos. La primera que agregues será la portada.
        </p>
      ) : (
        <div>
          <p className="mb-2 text-sm text-muted">
            <span className="tabular">{images.length}</span> de {LIMITS.maxImages} fotos. Se muestran en este orden; la marcada con estrella es la portada.
          </p>
          {broken.length > 0 && (
            <p role="alert" className="mb-2 text-sm text-red-600 dark:text-red-400">
              {broken.length === 1 ? "Una foto no se pudo cargar" : `${broken.length} fotos no se pudieron cargar`}: revisa que el enlace abra solo la imagen.
            </p>
          )}
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {images.map((url, index) => {
              const isCover = url === cover;
              const isBroken = broken.includes(url);
              return (
                <li key={url} className={`group relative overflow-hidden rounded-md border ${isCover ? "border-accent" : "border-line"} bg-letterbox`}>
                  {isBroken ? (
                    <div className="grid aspect-[4/3] place-items-center text-red-400" title={url}>
                      <ImageOff className="size-5" aria-label="No se pudo cargar" />
                    </div>
                  ) : (
                    <Thumb src={url} alt={`Foto ${index + 1}`} className="aspect-[4/3] w-full object-cover"
                      onError={() => setBroken((b) => (b.includes(url) ? b : [...b, url]))} />
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 px-1 py-0.5 text-white">
                    <PhotoButton label={isCover ? "Portada actual" : `Usar foto ${index + 1} como portada`} pressed={isCover}
                      onClick={() => set("thumbnailUrl", url)}>
                      <Star className={isCover ? "fill-accent text-accent" : ""} />
                    </PhotoButton>
                    <span className="flex">
                      <PhotoButton label={`Mover foto ${index + 1} antes`} disabled={index === 0} onClick={() => move(index, -1)}>
                        <ArrowLeft />
                      </PhotoButton>
                      <PhotoButton label={`Mover foto ${index + 1} después`} disabled={index === images.length - 1} onClick={() => move(index, 1)}>
                        <ArrowRight />
                      </PhotoButton>
                      <PhotoButton label={`Quitar foto ${index + 1}`} onClick={() => remove(url)}>
                        <X />
                      </PhotoButton>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function PhotoButton({ label, pressed, children, ...props }: {
  label: string;
  pressed?: boolean;
  children: React.ReactNode;
} & Omit<React.ComponentProps<"button">, "aria-label">) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed}
      className="rounded p-1 hover:bg-white/20 disabled:opacity-30 [&_svg]:size-3.5" {...props}>
      {children}
    </button>
  );
}
