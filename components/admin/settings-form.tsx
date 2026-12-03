"use client";

import { Loader2, Moon, Plus, Sun, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { refreshPublicContent } from "@/app/actions";
import { useSiteSettings } from "@/components/site-settings-provider";
import { LayoutPicker } from "@/components/admin/layout-picker";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { getDataProvider } from "@/lib/data";
import { LIMITS } from "@/lib/data/validation";
import { friendlyError } from "@/lib/errors";
import { useData } from "@/lib/hooks/use-data";
import { isDemoMode } from "@/lib/mode";
import { applyThemeToDocument } from "@/lib/theme";
import { SOCIAL_NETWORKS, type SiteSettingsInput, type SocialNetwork } from "@/types";

const SOCIAL_LABELS: Record<SocialNetwork, { label: string; placeholder: string }> = {
  instagram: { label: "Instagram", placeholder: "https://instagram.com/tu-productora" },
  youtube: { label: "YouTube", placeholder: "https://youtube.com/@tu-productora" },
  vimeo: { label: "Vimeo", placeholder: "https://vimeo.com/tu-productora" },
  tiktok: { label: "TikTok", placeholder: "https://tiktok.com/@tu-productora" },
  linkedin: { label: "LinkedIn", placeholder: "https://linkedin.com/company/tu-productora" },
  whatsapp: { label: "WhatsApp", placeholder: "https://wa.me/56912345678" },
};

function Section({ title, description, children }: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t border-line py-8 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      <div className="grid max-w-2xl gap-5">{children}</div>
    </section>
  );
}

const loadProjects = (p: Awaited<ReturnType<typeof getDataProvider>>) => p.listProjects();

export function SettingsForm() {
  const { settings, reload } = useSiteSettings();
  const toast = useToast();
  const { data: projects } = useData(loadProjects);
  const [draft, setDraft] = useState<SiteSettingsInput>(() => toInput(settings));
  const [newCategory, setNewCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Vista previa en vivo del tema y del acento; al salir se restaura lo guardado.
  useEffect(() => {
    applyThemeToDocument(draft);
  }, [draft]);
  useEffect(() => () => applyThemeToDocument(settings), [settings]);

  function set<K extends keyof SiteSettingsInput>(key: K, value: SiteSettingsInput[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function addCategory() {
    const value = newCategory.trim();
    if (!value || draft.categories.some((c) => c.toLowerCase() === value.toLowerCase())) return;
    set("categories", [...draft.categories, value]);
    setNewCategory("");
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const provider = await getDataProvider();
      await provider.saveSettings(draft);
      if (!isDemoMode) await refreshPublicContent();
      await reload();
      toast("Cambios guardados");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <Section title="Identidad" description="Cómo se presenta la productora en el sitio.">
        <Field label="Nombre">
          {(p) => (
            <Input {...p} required maxLength={LIMITS.siteName} value={draft.siteName}
              onChange={(e) => set("siteName", e.target.value)} />
          )}
        </Field>
        <Field label="Frase de presentación" hint="Aparece bajo el nombre en la portada.">
          {(p) => (
            <Input {...p} maxLength={LIMITS.tagline} value={draft.tagline}
              onChange={(e) => set("tagline", e.target.value)} />
          )}
        </Field>
        <Field label="Logo" hint="URL de una imagen (PNG o SVG). Si la dejas vacía se muestra el nombre.">
          {(p) => (
            <Input {...p} type="url" placeholder="https://" value={draft.logoUrl}
              onChange={(e) => set("logoUrl", e.target.value)} />
          )}
        </Field>
      </Section>

      <Section title="Apariencia" description="Los cambios se previsualizan mientras editas.">
        <fieldset>
          <legend className="text-sm font-medium">Tema del sitio</legend>
          <div className="mt-2 inline-flex rounded-md border border-line bg-surface p-1">
            {([
              ["dark", "Oscuro", Moon],
              ["light", "Claro", Sun],
            ] as const).map(([value, label, Icon]) => (
              <label key={value}
                className={`flex cursor-pointer items-center gap-2 rounded px-3 py-1.5 text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                  draft.theme === value ? "bg-ink text-canvas" : "text-muted hover:text-ink"
                }`}>
                <input type="radio" name="theme" value={value} className="sr-only"
                  checked={draft.theme === value} onChange={() => set("theme", value)} />
                <Icon className="size-4" aria-hidden />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Color de acento" hint="Botones, enlaces y marcas de visor.">
          {(p) => (
            <div className="flex items-center gap-3">
              <input type="color" aria-label="Elegir color" value={draft.accentColor}
                onChange={(e) => set("accentColor", e.target.value)}
                className="h-10 w-14 cursor-pointer rounded-md border border-line bg-surface p-1" />
              <Input {...p} className="max-w-32 font-mono uppercase" maxLength={7}
                value={draft.accentColor} onChange={(e) => set("accentColor", e.target.value)} />
            </div>
          )}
        </Field>
      </Section>

      <Section
        title="Diseño de la portada"
        description="Cómo se organiza la página principal. Usa Vista previa para verlo con tu contenido antes de guardar."
      >
        <LayoutPicker value={draft.layout} onChange={(layout) => set("layout", layout)} />
      </Section>

      <Section title="Sobre la productora">
        <Field label="Texto de presentación" hint={`${draft.about.length}/${LIMITS.about} caracteres`}>
          {(p) => (
            <Textarea {...p} rows={6} maxLength={LIMITS.about} value={draft.about}
              onChange={(e) => set("about", e.target.value)} />
          )}
        </Field>
      </Section>

      <Section title="Contacto" description="Se muestra junto al formulario de contacto.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email">
            {(p) => (
              <Input {...p} type="email" value={draft.email}
                onChange={(e) => set("email", e.target.value)} />
            )}
          </Field>
          <Field label="Teléfono">
            {(p) => (
              <Input {...p} type="tel" maxLength={LIMITS.phone} value={draft.phone}
                onChange={(e) => set("phone", e.target.value)} />
            )}
          </Field>
        </div>
        <Field label="Ciudad o dirección">
          {(p) => (
            <Input {...p} maxLength={LIMITS.location} value={draft.location}
              onChange={(e) => set("location", e.target.value)} />
          )}
        </Field>
      </Section>

      <Section title="Redes sociales" description="Deja vacías las que no uses: no se mostrarán.">
        {SOCIAL_NETWORKS.map((net) => (
          <Field key={net} label={SOCIAL_LABELS[net].label}>
            {(p) => (
              <Input {...p} type="url" placeholder={SOCIAL_LABELS[net].placeholder}
                value={draft.socials[net]}
                onChange={(e) => set("socials", { ...draft.socials, [net]: e.target.value })} />
            )}
          </Field>
        ))}
      </Section>

      <Section title="Portafolio" description="Categorías del filtro y video principal de la portada.">
        <div>
          <p className="text-sm font-medium">Categorías</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {draft.categories.map((category) => (
              <li key={category}
                className="flex items-center gap-1 rounded-full border border-line bg-surface py-1 pr-1 pl-3 text-sm">
                {category}
                <button type="button" aria-label={`Quitar ${category}`}
                  disabled={draft.categories.length <= 1}
                  onClick={() => set("categories", draft.categories.filter((c) => c !== category))}
                  className="rounded-full p-1 text-muted hover:bg-ink/10 hover:text-ink disabled:opacity-30">
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex max-w-sm gap-2">
            <Input aria-label="Nueva categoría" placeholder="Nueva categoría" value={newCategory}
              maxLength={LIMITS.category}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }} />
            <Button variant="secondary" onClick={addCategory} disabled={!newCategory.trim()}>
              <Plus aria-hidden />
              Agregar
            </Button>
          </div>
        </div>
        <Field label="Showreel de portada" hint="Si no eliges uno, se usa el primer proyecto destacado.">
          {(p) => (
            <Select {...p} value={draft.showreelProjectId}
              onChange={(e) => set("showreelProjectId", e.target.value)}>
              <option value="">Primer proyecto destacado</option>
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t border-line bg-canvas/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden />}
          Guardar cambios
        </Button>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}

function toInput(settings: SiteSettingsInput & { updatedAt?: number }): SiteSettingsInput {
  const { updatedAt, ...rest } = settings;
  void updatedAt;
  return structuredClone(rest);
}
