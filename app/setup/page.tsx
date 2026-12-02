import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Habilitar proyecto", robots: { index: false } };

export default function SetupPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="max-w-md space-y-4">
        <h1 className="text-2xl font-semibold">Habilitar proyecto</h1>
        <p className="text-sm text-muted">
          Aquí estará el asistente para conectar tu propio Firebase y publicar el sitio en Vercel.
          Se agrega en la fase 6.
        </p>
        <ButtonLink href="/admin" variant="secondary">Volver al panel</ButtonLink>
      </div>
    </main>
  );
}
