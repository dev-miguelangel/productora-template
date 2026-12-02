import type { SiteSettings } from "@/types";

// En celular solo se muestra Contacto para que el nombre no se corte.
const NAV = [
  { href: "#trabajos", label: "Trabajos", mobile: false },
  { href: "#nosotros", label: "Nosotros", mobile: false },
  { href: "#contacto", label: "Contacto", mobile: true },
];

/** Va sobre la franja negra superior del hero. */
export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="absolute inset-x-0 top-0 z-10 text-white">
      <div className="mx-auto flex h-20 max-w-[110rem] items-center justify-between gap-6 px-4 sm:h-24 sm:px-8">
        <a href="#" className="flex min-w-0 items-center gap-3">
          {settings.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- logo en dominio arbitrario
            <img src={settings.logoUrl} alt={settings.siteName} className="h-8 w-auto sm:h-10" />
          ) : (
            <span className="font-wide truncate text-base font-extrabold tracking-tight sm:text-lg">
              {settings.siteName}
            </span>
          )}
        </a>
        <nav aria-label="Principal">
          <ul className="flex gap-4 text-sm sm:gap-8 sm:text-base">
            {NAV.map(({ href, label, mobile }) => (
              <li key={href} className={mobile ? "" : "hidden sm:block"}>
                <a href={href} className="text-white/80 hover:text-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
