"use client";

import {
  Clapperboard,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { DemoBanner } from "@/components/admin/demo-banner";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-context";
import { isDemoMode } from "@/lib/mode";

const NAV = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Proyectos", icon: Clapperboard },
  { href: "/admin/messages", label: "Mensajes", icon: Inbox },
  { href: "/admin/settings", label: "Configuración", icon: Settings },
] as const;

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const { status, email, signOut } = useAuth();
  const { settings } = useSiteSettings();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "signed-out") router.replace("/admin/login");
  }, [status, router]);

  if (status === "loading" || status === "signed-out") {
    return (
      <div className="grid min-h-dvh place-items-center text-muted" aria-busy>
        <Loader2 className="size-6 animate-spin" aria-label="Cargando" />
      </div>
    );
  }

  if (status === "not-admin") {
    return (
      <main className="grid min-h-dvh place-items-center px-4">
        <div className="max-w-sm space-y-4">
          <h1 className="text-xl font-semibold">Esta cuenta no administra el sitio</h1>
          <p className="text-sm text-muted">
            {email} inició sesión, pero no está en la lista de administradores. Entra con la
            cuenta creada al habilitar el proyecto.
          </p>
          <Button variant="secondary" onClick={() => void signOut()}>
            Cerrar sesión
          </Button>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {isDemoMode && <DemoBanner />}
      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-line bg-surface md:w-60 md:shrink-0 md:border-r md:border-b-0">
          <div className="flex items-center justify-between px-4 py-4 md:px-5 md:py-6">
            <Link href="/admin" className="font-wide truncate text-base font-extrabold tracking-tight">
              {settings.siteName}
            </Link>
          </div>
          <nav aria-label="Panel" className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-3">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                    active
                      ? "bg-ink text-canvas"
                      : "text-muted hover:bg-ink/5 hover:text-ink dark:hover:bg-ink/10"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden flex-col gap-1 border-t border-line px-3 py-3 md:mt-4 md:flex">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted hover:text-ink"
            >
              <ExternalLink className="size-4" aria-hidden />
              Ver sitio
            </Link>
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => void signOut()}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-muted hover:text-ink"
              >
                <LogOut className="size-4" aria-hidden />
                Cerrar sesión
              </button>
            )}
          </div>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
