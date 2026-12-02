import { redirect } from "next/navigation";
import { SetupLoader } from "@/components/setup/setup-loader";
import { appMode } from "@/lib/mode";

export const metadata = { title: "Habilitar proyecto", robots: { index: false } };

export default function SetupPage() {
  // Con Firebase configurado el asistente ya no tiene sentido.
  if (appMode === "firebase") redirect("/admin/login");
  return <SetupLoader />;
}
