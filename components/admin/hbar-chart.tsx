"use client";

export interface BarRow {
  key: string;
  label: string;
  value: number;
}

interface HBarChartProps {
  rows: BarRow[];
  /** Unidad para el tooltip, en plural y singular. */
  unit: [singular: string, plural: string];
  emptyText: string;
}

/**
 * Barras horizontales de una sola serie: una tinta (acento legible en ambos
 * temas), base a la izquierda, extremo de dato redondeado y valor escrito
 * junto a cada barra para que el dato nunca dependa solo del color.
 */
export function HBarChart({ rows, unit, emptyText }: HBarChartProps) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  const total = rows.reduce((sum, r) => sum + r.value, 0);

  if (rows.length === 0 || max === 0) {
    return <p className="py-6 text-sm text-muted">{emptyText}</p>;
  }

  return (
    <ul className="grid gap-1">
      {rows.map((row) => {
        const pct = (row.value / max) * 100;
        const share = total ? Math.round((row.value / total) * 100) : 0;
        const tooltip = `${row.label}: ${row.value} ${row.value === 1 ? unit[0] : unit[1]} (${share}%)`;
        return (
          <li
            key={row.key}
            className="group relative grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-3 rounded px-1 py-1.5 hover:bg-ink/5"
          >
            <span className="truncate text-sm text-muted group-hover:text-ink" title={row.label}>
              {row.label}
            </span>
            <span className="flex items-center gap-2">
              <span
                className="h-3 rounded-r bg-accent-ink transition-[width] duration-500"
                style={{ width: `max(${pct}%, 2px)` }}
                aria-hidden
              />
              <span className="tabular shrink-0 text-sm font-medium">{row.value}</span>
            </span>
            <span
              role="tooltip"
              className="pointer-events-none absolute -top-8 left-[10.75rem] z-10 hidden rounded-md border border-line bg-surface px-2.5 py-1 text-xs whitespace-nowrap shadow-md group-hover:block"
            >
              {tooltip}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
