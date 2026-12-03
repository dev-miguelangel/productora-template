"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { HBarChart } from "@/components/admin/hbar-chart";
import { useSiteSettings } from "@/components/site-settings-provider";
import type { DataProvider } from "@/lib/data";
import { useData } from "@/lib/hooks/use-data";
import { isDemoMode } from "@/lib/mode";

const TOP_VIEWS = 10;

const loadDashboard = async (p: DataProvider) => {
  const [projects, messages, views] = await Promise.all([
    p.listProjects({ includeHidden: true }),
    p.listMessages(),
    p.getViews(),
  ]);
  return { projects, messages, views };
};

function StatTile({ label, value, detail, href }: {
  label: string;
  value: number;
  detail: string;
  href?: string;
}) {
  const body = (
    <>
      <span className="text-sm text-muted">{label}</span>
      <span className="tabular mt-2 block text-4xl font-semibold tracking-tight">{value}</span>
      <span className="mt-1 block text-sm text-muted">{detail}</span>
    </>
  );
  const className = "block rounded-lg border border-line bg-surface p-5";
  return href ? (
    <Link href={href} className={`${className} hover:border-muted`}>{body}</Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

function Panel({ title, description, children }: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-line bg-surface p-5">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-0.5 text-sm text-muted">{description}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function DashboardPage() {
  const { settings } = useSiteSettings();
  const { data, loading, error } = useData(loadDashboard);

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-muted">
        <Loader2 className="size-6 animate-spin" aria-label="Cargando estadísticas" />
      </div>
    );
  }
  if (error || !data) {
    return (
      <p role="alert" className="text-sm text-red-600">
        No se pudieron cargar las estadísticas. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const { projects, messages, views } = data;
  const unread = messages.filter((m) => !m.read).length;
  const published = projects.filter((p) => p.visible);
  const hidden = projects.length - published.length;
  const featured = published.filter((p) => p.featured).length;
  const totalViews = projects.reduce((sum, p) => sum + (views[p.id] ?? 0), 0);

  const counts = new Map<string, number>();
  for (const p of published) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const categoryRows = [
    ...settings.categories.map((c) => ({ key: c, label: c, value: counts.get(c) ?? 0 })),
    ...[...counts.entries()]
      .filter(([c]) => !settings.categories.includes(c))
      .map(([c, value]) => ({ key: c, label: c, value })),
  ];

  const viewRows = projects
    .map((p) => ({ key: p.id, label: p.title, value: views[p.id] ?? 0 }))
    .filter((r) => r.value > 0)
    .toSorted((a, b) => b.value - a.value)
    .slice(0, TOP_VIEWS);

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold">Resumen</h1>
      {isDemoMode && (
        <p className="mt-1 text-sm text-muted">Las cifras del prototipo son de ejemplo.</p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <StatTile
          label="Proyectos publicados"
          value={published.length}
          detail={[
            `${featured} ${featured === 1 ? "destacado" : "destacados"}`,
            hidden > 0 && `${hidden} ${hidden === 1 ? "oculto" : "ocultos"}`,
          ].filter(Boolean).join(", ")}
          href="/admin/projects"
        />
        <StatTile
          label="Vistas"
          value={totalViews}
          detail="Veces que se abrió un trabajo en el sitio"
        />
        <StatTile
          label="Mensajes sin leer"
          value={unread}
          detail={`${messages.length - unread} leídos de ${messages.length}`}
          href="/admin/messages"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Proyectos por categoría" description="Cuántos trabajos hay publicados en cada una.">
          <HBarChart rows={categoryRows} unit={["proyecto", "proyectos"]} emptyText="Aún no hay proyectos publicados." />
        </Panel>
        <Panel
          title="Lo más visto"
          description={`Vistas por trabajo${viewRows.length === TOP_VIEWS ? `, los ${TOP_VIEWS} primeros` : ""}.`}
        >
          <HBarChart
            rows={viewRows}
            unit={["vista", "vistas"]}
            emptyText="Todavía nadie abrió un trabajo. Las vistas se cuentan una vez por visita."
          />
        </Panel>
      </div>
    </div>
  );
}
