"use client";

import { ArrowLeft, Loader2, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useState } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Button, buttonClass } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { getDataProvider, type DataProvider } from "@/lib/data";
import { friendlyError } from "@/lib/errors";
import { useData } from "@/lib/hooks/use-data";
import type { Message } from "@/types";

const loadMessages = (p: DataProvider) => p.listMessages();

const dateFormat = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

type Filter = "all" | "unread";

export function Inbox() {
  const { settings } = useSiteSettings();
  const { data: messages, loading, error, reload } = useData(loadMessages);
  const toast = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  async function run(action: (p: DataProvider) => Promise<void>, done?: string) {
    setBusy(true);
    try {
      await action(await getDataProvider());
      await reload();
      if (done) toast(done);
    } catch (err) {
      toast(friendlyError(err), "error");
    } finally {
      setBusy(false);
    }
  }

  function open(message: Message) {
    setSelectedId(message.id);
    setConfirmDelete(false);
    if (!message.read) void run((p) => p.setMessageRead(message.id, true));
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-muted">
        <Loader2 className="size-6 animate-spin" aria-label="Cargando mensajes" />
      </div>
    );
  }
  if (error || !messages) {
    return (
      <p role="alert" className="text-sm text-red-600">
        No se pudieron cargar los mensajes. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const unread = messages.filter((m) => !m.read).length;
  const visible = filter === "unread" ? messages.filter((m) => !m.read) : messages;
  const selected = messages.find((m) => m.id === selectedId) ?? null;

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Mensajes</h1>
          <p className="mt-1 text-sm text-muted">
            Lo que llega desde el formulario de contacto del sitio.
          </p>
        </div>
        <div role="group" aria-label="Filtrar mensajes" className="inline-flex rounded-md border border-line bg-surface p-1 text-sm">
          {([
            ["all", `Todos (${messages.length})`],
            ["unread", `Sin leer (${unread})`],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`rounded px-3 py-1.5 ${filter === value ? "bg-ink text-canvas" : "text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-line p-10 text-center">
          <p className="font-medium">Aún no llegan mensajes</p>
          <p className="mt-1 text-sm text-muted">
            Cuando alguien escriba desde el formulario de contacto, aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-[22rem_1fr]">
          <ul
            className={`divide-y divide-line self-start overflow-hidden rounded-lg border border-line bg-surface ${selected ? "hidden lg:block" : ""}`}
          >
            {visible.length === 0 && (
              <li className="p-5 text-sm text-muted">No hay mensajes sin leer.</li>
            )}
            {visible.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => open(m)}
                  aria-current={m.id === selectedId ? "true" : undefined}
                  className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-ink/5 ${m.id === selectedId ? "bg-ink/5" : ""}`}
                >
                  <span
                    className={`mt-1.5 size-2 shrink-0 rounded-full ${m.read ? "" : "bg-accent"}`}
                    aria-label={m.read ? undefined : "Sin leer"}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={`truncate ${m.read ? "" : "font-semibold"}`}>{m.name}</span>
                      <span className="shrink-0 text-xs text-muted">
                        {m.createdAt ? dateFormat.format(m.createdAt) : ""}
                      </span>
                    </span>
                    <span className="block text-xs text-muted">{m.projectType}</span>
                    <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{m.message}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <article className="rounded-lg border border-line bg-surface p-5 sm:p-6">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink lg:hidden"
              >
                <ArrowLeft className="size-4" aria-hidden />
                Volver a la lista
              </button>
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
                <div>
                  <h2 className="text-lg font-semibold">{selected.name}</h2>
                  <a href={`mailto:${selected.email}`} className="text-sm text-accent-ink hover:underline">
                    {selected.email}
                  </a>
                  <p className="mt-1 text-sm text-muted">
                    {selected.projectType}
                    {selected.createdAt ? `, ${dateFormat.format(selected.createdAt)}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: tu proyecto con ${settings.siteName}`)}`}
                    className={buttonClass("primary", "sm")}
                  >
                    <Reply aria-hidden />
                    Responder
                  </a>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() =>
                      void run(
                        (p) => p.setMessageRead(selected.id, !selected.read),
                        selected.read ? "Marcado como no leído" : "Marcado como leído",
                      )
                    }
                  >
                    {selected.read ? <Mail aria-hidden /> : <MailOpen aria-hidden />}
                    {selected.read ? "Marcar como no leído" : "Marcar como leído"}
                  </Button>
                  {!confirmDelete && (
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)}>
                      <Trash2 aria-hidden />
                      Eliminar
                    </Button>
                  )}
                </div>
              </header>
              {confirmDelete && (
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md border border-red-600/30 bg-red-600/5 p-3 text-sm">
                  <span className="flex-1">¿Eliminar este mensaje? No se puede deshacer.</span>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onClick={() => {
                      const id = selected.id;
                      setSelectedId(null);
                      setConfirmDelete(false);
                      void run((p) => p.deleteMessage(id), "Mensaje eliminado");
                    }}
                  >
                    Eliminar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Cancelar
                  </Button>
                </div>
              )}
              <p className="mt-5 max-w-prose leading-relaxed whitespace-pre-line">{selected.message}</p>
            </article>
          ) : (
            <div className="hidden place-items-center rounded-lg border border-dashed border-line p-10 text-sm text-muted lg:grid">
              Elige un mensaje para leerlo.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
