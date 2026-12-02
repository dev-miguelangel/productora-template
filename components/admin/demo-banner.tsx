"use client";

import { RotateCcw, Rocket } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { resetDemoData } from "@/lib/data";

export function DemoBanner() {
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);

  async function reset() {
    await resetDemoData();
    setConfirming(false);
    toast("Se restauró el contenido de ejemplo");
  }

  return (
    <div className="border-b border-accent/40 bg-accent/10 px-4 py-3 text-sm sm:px-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="min-w-0 basis-full sm:basis-auto sm:flex-1">
          <strong className="font-semibold">Modo prototipo.</strong>{" "}
          <span className="text-muted">
            Los cambios se guardan solo en este navegador. Habilita el proyecto para publicarlos
            con tu propia base de datos.
          </span>
        </p>
        <div className="flex items-center gap-2">
          {confirming ? (
            <>
              <span className="text-muted">¿Borrar tus cambios?</span>
              <Button size="sm" variant="danger" onClick={reset}>
                Restaurar ejemplo
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>
              <RotateCcw aria-hidden />
              Restaurar ejemplo
            </Button>
          )}
          <ButtonLink href="/setup" size="sm">
            <Rocket aria-hidden />
            Habilitar proyecto
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
