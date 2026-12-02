"use client";

import { Clapperboard, Inbox, Settings } from "lucide-react";
import Link from "next/link";
import { useData } from "@/lib/hooks/use-data";
import type { DataProvider } from "@/lib/data";

const loadSummary = async (p: DataProvider) => {
  const [projects, messages] = await Promise.all([p.listProjects(), p.listMessages()]);
  return { projects: projects.length, unread: messages.filter((m) => !m.read).length };
};

export default function AdminHome() {
  const { data } = useData(loadSummary);
  const links = [
    {
      href: "/admin/projects",
      icon: Clapperboard,
      title: "Proyectos",
      text: data ? `${data.projects} publicados` : "Cargando…",
    },
    {
      href: "/admin/messages",
      icon: Inbox,
      title: "Mensajes",
      text: data ? (data.unread ? `${data.unread} sin leer` : "Todo leído") : "Cargando…",
    },
    {
      href: "/admin/settings",
      icon: Settings,
      title: "Configuración",
      text: "Identidad, tema, contacto y redes",
    },
  ];
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold">Resumen</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {links.map(({ href, icon: Icon, title, text }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full flex-col gap-3 rounded-lg border border-line bg-surface p-5 hover:border-muted"
            >
              <Icon className="size-5 text-accent-ink" aria-hidden />
              <span className="font-semibold">{title}</span>
              <span className="text-sm text-muted">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
