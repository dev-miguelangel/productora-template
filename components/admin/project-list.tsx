"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Images, Loader2, Pencil, Play, Plus, Send, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { refreshPublicContent } from "@/app/actions";
import { Thumb } from "@/components/thumb";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { getDataProvider, type DataProvider } from "@/lib/data";
import { toProjectInput } from "@/lib/data/validation";
import { friendlyError } from "@/lib/errors";
import { useData } from "@/lib/hooks/use-data";
import { isDemoMode } from "@/lib/mode";
import type { Project } from "@/types";
import { InstagramKit } from "./instagram-kit";
import { ProjectForm } from "./project-form";

const loadProjects = (p: DataProvider) => p.listProjects({ includeHidden: true });

type Editing = { project: Project | null } | null;

export function ProjectList() {
  const { data: projects, loading, error, reload } = useData(loadProjects);
  const toast = useToast();
  const [editing, setEditing] = useState<Editing>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [sharing, setSharing] = useState<Project | null>(null);

  async function run(id: string, action: (p: DataProvider) => Promise<void>, done?: string) {
    setBusy(id);
    try {
      await action(await getDataProvider());
      if (!isDemoMode) await refreshPublicContent();
      await reload();
      if (done) toast(done);
    } catch (err) {
      toast(friendlyError(err), "error");
    } finally {
      setBusy(null);
    }
  }

  function move(index: number, delta: -1 | 1) {
    if (!projects) return;
    const ids = projects.map((p) => p.id);
    const target = index + delta;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void run(projects[index].id, (p) => p.reorderProjects(ids));
  }

  function toggleVisible(project: Project) {
    void run(
      project.id,
      (p) => p.saveProject(toProjectInput(project, { visible: !project.visible }), project.id).then(() => undefined),
      project.visible ? "Proyecto oculto: ya no aparece en el sitio" : "Proyecto visible en el sitio",
    );
  }

  function toggleFeatured(project: Project) {
    void run(
      project.id,
      (p) => p.saveProject(toProjectInput(project, { featured: !project.featured }), project.id).then(() => undefined),
      project.featured ? "Ya no está destacado" : "Proyecto destacado",
    );
  }

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Proyectos</h1>
          <p className="mt-1 text-sm text-muted">
            El orden de esta lista es el orden del portafolio en el sitio.
          </p>
        </div>
        <Button onClick={() => setEditing({ project: null })}>
          <Plus aria-hidden />
          Agregar proyecto
        </Button>
      </div>

      {loading && (
        <div className="mt-10 flex justify-center text-muted">
          <Loader2 className="size-6 animate-spin" aria-label="Cargando proyectos" />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-6 text-sm text-red-600">
          No se pudieron cargar los proyectos. Recarga la página para intentarlo de nuevo.
        </p>
      )}
      {projects && projects.length === 0 && (
        <div className="mt-8 rounded-lg border border-dashed border-line p-10 text-center">
          <p className="font-medium">Todavía no hay proyectos</p>
          <p className="mt-1 text-sm text-muted">
            Agrega el primero pegando el enlace de un video de YouTube.
          </p>
          <Button className="mt-4" onClick={() => setEditing({ project: null })}>
            <Plus aria-hidden />
            Agregar proyecto
          </Button>
        </div>
      )}

      {projects && projects.length > 0 && (
        <ol className="mt-6 divide-y divide-line rounded-lg border border-line bg-surface">
          {projects.map((project, index) => (
            <li key={project.id} className="flex flex-wrap items-center gap-4 p-3 sm:flex-nowrap">
              <Thumb
                src={project.thumbnailUrl}
                alt=""
                className={`aspect-video w-28 shrink-0 rounded bg-letterbox object-cover ${project.visible ? "" : "opacity-40 grayscale"}`}
              />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 font-medium">
                  <span className={`truncate ${project.visible ? "" : "text-muted"}`}>{project.title}</span>
                  {!project.visible && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs text-muted">
                      <EyeOff className="size-3" aria-hidden />
                      Oculto
                    </span>
                  )}
                  {project.featured && (
                    <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent-ink">
                      Destacado
                    </span>
                  )}
                </p>
                <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
                  <span className="inline-flex items-center gap-1">
                    {project.type === "photo" ? <Images className="size-3.5" aria-hidden /> : <Play className="size-3.5" aria-hidden />}
                    {project.type === "photo" ? `${project.images.length} fotos` : "Video"}
                  </span>
                  {project.client && <span>{project.client}</span>}
                  <span>{project.category}</span>
                  <span className="tabular">{project.year}</span>
                </p>
              </div>

              {confirmDelete === project.id ? (
                <div className="flex items-center gap-2 text-sm">
                  <span>¿Eliminar este proyecto?</span>
                  <Button size="sm" variant="danger" disabled={busy === project.id}
                    onClick={() => {
                      setConfirmDelete(null);
                      void run(project.id, (p) => p.deleteProject(project.id), "Proyecto eliminado");
                    }}>
                    Eliminar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(null)}>
                    Cancelar
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-0.5" aria-busy={busy === project.id}>
                  <IconButton label={project.featured ? `Quitar destacado de ${project.title}` : `Destacar ${project.title}`}
                    pressed={project.featured} disabled={busy !== null} onClick={() => toggleFeatured(project)}>
                    <Star className={project.featured ? "fill-accent text-accent" : ""} />
                  </IconButton>
                  <IconButton label={project.visible ? `Ocultar ${project.title}` : `Mostrar ${project.title}`}
                    pressed={!project.visible} disabled={busy !== null} onClick={() => toggleVisible(project)}>
                    {project.visible ? <Eye /> : <EyeOff />}
                  </IconButton>
                  <IconButton label={`Subir ${project.title}`} disabled={index === 0 || busy !== null}
                    onClick={() => move(index, -1)}>
                    <ArrowUp />
                  </IconButton>
                  <IconButton label={`Bajar ${project.title}`}
                    disabled={index === projects.length - 1 || busy !== null} onClick={() => move(index, 1)}>
                    <ArrowDown />
                  </IconButton>
                  <IconButton label={`Compartir ${project.title} en Instagram`} onClick={() => setSharing(project)}>
                    <Send />
                  </IconButton>
                  <IconButton label={`Editar ${project.title}`} onClick={() => setEditing({ project })}>
                    <Pencil />
                  </IconButton>
                  <IconButton label={`Eliminar ${project.title}`} onClick={() => setConfirmDelete(project.id)}>
                    <Trash2 />
                  </IconButton>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      <Dialog
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.project ? "Editar proyecto" : "Agregar proyecto"}
      >
        {editing && (
          <ProjectForm
            key={editing.project?.id ?? "new"}
            project={editing.project}
            nextOrder={projects?.length ?? 0}
            onCancel={() => setEditing(null)}
            onSaved={(message) => {
              setEditing(null);
              void reload();
              toast(message);
            }}
          />
        )}
      </Dialog>

      <Dialog
        open={sharing !== null}
        onClose={() => setSharing(null)}
        title={sharing ? `Compartir en Instagram: ${sharing.title}` : "Compartir en Instagram"}
        size="lg"
      >
        {sharing && <InstagramKit key={sharing.id} project={sharing} />}
      </Dialog>
    </div>
  );
}

function IconButton({ label, pressed, children, ...props }: {
  label: string;
  pressed?: boolean;
  children: React.ReactNode;
} & Omit<React.ComponentProps<"button">, "aria-label">) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed}
      className="rounded-md p-2 text-muted hover:bg-ink/10 hover:text-ink disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4"
      {...props}>
      {children}
    </button>
  );
}
