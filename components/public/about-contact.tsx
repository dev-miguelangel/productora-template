"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { getDataProvider } from "@/lib/data";
import { ValidationError } from "@/lib/data/types";
import { LIMITS } from "@/lib/data/validation";
import type { MessageInput, SiteSettings } from "@/types";
import { SocialLinks } from "./social-links";

const OTHER = "Otro";

/**
 * `compact`: una sola columna, para cuando la sección vive dentro de una
 * columna angosta (diseño de pantalla dividida).
 */
export function AboutContact({ settings, compact = false }: { settings: SiteSettings; compact?: boolean }) {
  const phoneHref = settings.phone.replace(/[^\d+]/g, "");
  const container = compact
    ? "grid px-6 sm:px-10"
    : "mx-auto grid max-w-[110rem] px-4 sm:px-8 lg:grid-cols-[1fr_2fr]";
  return (
    <>
      <section id="nosotros" aria-labelledby="nosotros-title" className="scroll-mt-6 border-t border-line py-16 sm:py-24">
        <div className={`${container} gap-10`}>
          <h2 id="nosotros-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
            Nosotros
          </h2>
          <p className="max-w-[38ch] text-2xl leading-snug text-pretty whitespace-pre-line sm:text-3xl sm:leading-snug">
            {settings.about}
          </p>
        </div>
      </section>

      <section id="contacto" aria-labelledby="contacto-title" className="scroll-mt-6 border-t border-line py-16 sm:py-24">
        <div className={`${container} gap-12`}>
          <div>
            <h2 id="contacto-title" className="font-wide text-3xl font-extrabold tracking-tight sm:text-5xl">
              Contacto
            </h2>
            <p className="mt-4 max-w-sm text-muted">
              Cuéntanos qué quieres filmar. Respondemos con una propuesta y un presupuesto.
            </p>
            <dl className="mt-8 space-y-4">
              {settings.email && (
                <div>
                  <dt className="text-sm text-muted">Email</dt>
                  <dd><a href={`mailto:${settings.email}`} className="text-lg hover:text-accent-ink">{settings.email}</a></dd>
                </div>
              )}
              {settings.phone && (
                <div>
                  <dt className="text-sm text-muted">Teléfono</dt>
                  <dd><a href={`tel:${phoneHref}`} className="tabular text-lg hover:text-accent-ink">{settings.phone}</a></dd>
                </div>
              )}
              {settings.location && (
                <div>
                  <dt className="text-sm text-muted">Estudio</dt>
                  <dd className="text-lg">{settings.location}</dd>
                </div>
              )}
            </dl>
            <SocialLinks socials={settings.socials} className="mt-8" />
          </div>
          <ContactForm settings={settings} />
        </div>
      </section>
    </>
  );
}

function ContactForm({ settings }: { settings: SiteSettings }) {
  const empty: MessageInput = { name: "", email: "", projectType: settings.categories[0] ?? OTHER, message: "" };
  const [form, setForm] = useState<MessageInput>(empty);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState("");

  function set<K extends keyof MessageInput>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setStatus("sending");
    try {
      // Un bot que rellena el campo oculto recibe la misma respuesta, sin guardar nada.
      if (!honeypot) await (await getDataProvider()).addMessage(form);
      setSentTo(form.email);
      setForm(empty);
      setStatus("sent");
    } catch (err) {
      setError(
        err instanceof ValidationError
          ? err.message
          : `No se pudo enviar el mensaje. Inténtalo de nuevo${settings.email ? ` o escríbenos a ${settings.email}` : ""}.`,
      );
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="self-start rounded-lg border border-line bg-surface p-8">
        <CheckCircle2 className="size-7 text-accent-ink" aria-hidden />
        <p className="mt-4 text-xl font-semibold">Mensaje enviado</p>
        <p className="mt-2 text-muted">Te responderemos a {sentTo}.</p>
        <Button variant="secondary" className="mt-6" onClick={() => setStatus("idle")}>
          Enviar otro mensaje
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-5 sm:grid-cols-2">
      <Field label="Nombre">
        {(p) => <Input {...p} required autoComplete="name" maxLength={LIMITS.name} value={form.name} onChange={(e) => set("name", e.target.value)} />}
      </Field>
      <Field label="Email">
        {(p) => <Input {...p} required type="email" autoComplete="email" maxLength={LIMITS.email} value={form.email} onChange={(e) => set("email", e.target.value)} />}
      </Field>
      <Field label="Tipo de proyecto" className="sm:col-span-2">
        {(p) => (
          <Select {...p} value={form.projectType} onChange={(e) => set("projectType", e.target.value)}>
            {[...settings.categories, OTHER].map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Mensaje" className="sm:col-span-2" hint="Fechas, duración, presupuesto aproximado: todo ayuda.">
        {(p) => <Textarea {...p} required rows={6} maxLength={LIMITS.message} value={form.message} onChange={(e) => set("message", e.target.value)} />}
      </Field>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Sitio web
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <Button type="submit" disabled={status === "sending"} className="h-12 px-6 text-base">
          {status === "sending" && <Loader2 className="animate-spin" aria-hidden />}
          Enviar mensaje
        </Button>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </div>
    </form>
  );
}
