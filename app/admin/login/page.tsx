"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useSiteSettings } from "@/components/site-settings-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { authErrorMessage, useAuth } from "@/lib/auth/auth-context";
import { isDemoMode } from "@/lib/mode";

export default function LoginPage() {
  const { status, signIn } = useAuth();
  const { settings } = useSiteSettings();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (status === "admin" && !isDemoMode) router.replace("/admin");
  }, [status, router]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await signIn(email, password);
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <div className="w-full max-w-sm">
        <p className="font-wide text-lg font-extrabold tracking-tight">{settings.siteName}</p>
        <h1 className="mt-6 text-2xl font-semibold">Entrar al panel</h1>

        {isDemoMode ? (
          <div className="mt-4 space-y-4 text-sm text-muted">
            <p>
              Este sitio está en modo prototipo: el panel no pide contraseña y los cambios se
              guardan solo en este navegador.
            </p>
            <ButtonLink href="/admin">Ir al panel</ButtonLink>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field label="Email">
              {(p) => (
                <Input
                  {...p}
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              )}
            </Field>
            <Field label="Contraseña">
              {(p) => (
                <Input
                  {...p}
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              )}
            </Field>
            {error && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={pending || !email || !password}>
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              Entrar
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
