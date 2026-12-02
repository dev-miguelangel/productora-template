import { ValidationError } from "@/lib/data/types";

/** Mensaje claro para mostrar en la interfaz, sin detalles técnicos. */
export function friendlyError(error: unknown): string {
  if (error instanceof ValidationError) return error.message;
  const code = (error as { code?: string })?.code;
  if (code === "permission-denied") {
    return "Tu cuenta no tiene permiso para hacer este cambio.";
  }
  if (code === "unavailable") return "No hay conexión con la base de datos. Inténtalo de nuevo.";
  return "Algo falló al guardar. Inténtalo de nuevo.";
}
