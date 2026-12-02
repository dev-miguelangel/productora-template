"use client";

import dynamic from "next/dynamic";

// El asistente lee su progreso de localStorage: se renderiza solo en el navegador.
export const SetupLoader = dynamic(
  () => import("./setup-wizard").then((m) => m.SetupWizard),
  { ssr: false },
);
