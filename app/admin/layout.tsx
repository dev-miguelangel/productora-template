import type { Metadata } from "next";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/lib/auth/auth-context";

export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};

// El panel espera a confirmar la sesión en el navegador antes de mostrarse:
// no es una navegación instantánea y no se valida como tal.
export const instant = false;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
