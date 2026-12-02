"use client";

import { AlertTriangle, Check, CheckCircle2, Copy, ExternalLink } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function StepHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {children && <div className="mt-2 max-w-2xl text-muted">{children}</div>}
    </header>
  );
}

/** Instrucciones a seguir en otra pestaña (consola de Firebase o Vercel). */
export function Instructions({ items }: { items: ReactNode[] }) {
  return (
    <ol className="max-w-2xl space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3">
          <span className="tabular grid size-6 shrink-0 place-items-center rounded-full border border-line text-xs font-medium text-muted">
            {i + 1}
          </span>
          <span className="pt-0.5 text-sm leading-relaxed">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-accent-ink underline underline-offset-2">
      {children}
      <ExternalLink className="size-3.5" aria-hidden />
    </a>
  );
}

export function Notice({ tone, children }: { tone: "success" | "error" | "warning"; children: ReactNode }) {
  const styles = {
    success: "border-emerald-600/30 bg-emerald-600/5",
    error: "border-red-600/30 bg-red-600/5",
    warning: "border-accent/40 bg-accent/10",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : AlertTriangle;
  const iconColor = tone === "success" ? "text-emerald-600" : tone === "error" ? "text-red-600" : "text-accent-ink";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex max-w-2xl gap-3 rounded-md border p-3 text-sm ${styles}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${iconColor}`} aria-hidden />
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

export function CodeBlock({ code, label, maxHeight = "16rem" }: { code: string; label: string; maxHeight?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="max-w-2xl overflow-hidden rounded-md border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="text-xs text-muted">{label}</span>
        <Button
          size="sm"
          variant="ghost"
          onClick={async () => {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? "Copiado" : "Copiar"}
        </Button>
      </div>
      <pre className="overflow-auto p-3 font-mono text-xs leading-relaxed" style={{ maxHeight }}>
        {code}
      </pre>
    </div>
  );
}
