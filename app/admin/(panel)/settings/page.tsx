import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Configuración" };

export default function SettingsPage() {
  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold">Configuración</h1>
      <p className="mt-1 text-sm text-muted">Identidad, apariencia, contacto y redes del sitio.</p>
      <div className="mt-6">
        <SettingsForm />
      </div>
    </div>
  );
}
