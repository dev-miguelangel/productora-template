"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { isDemoMode } from "@/lib/mode";

export type AuthStatus = "loading" | "signed-out" | "not-admin" | "admin";

interface AuthContextValue {
  status: AuthStatus;
  email: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "El email o la contraseña no coinciden.",
  "auth/invalid-email": "Escribe un email válido.",
  "auth/user-disabled": "Esta cuenta está deshabilitada.",
  "auth/too-many-requests":
    "Demasiados intentos. Espera unos minutos o restablece la contraseña desde Firebase.",
  "auth/network-request-failed": "No hay conexión. Revisa tu red e inténtalo de nuevo.",
};

export function authErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code ?? "";
  return AUTH_ERRORS[code] ?? "No se pudo iniciar sesión. Inténtalo de nuevo.";
}

/**
 * Prototipo: el admin está abierto (no hay backend que proteger).
 * Producción: Firebase Auth + comprobación de la lista de administradores.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(isDemoMode ? "admin" : "loading");
  const [email, setEmail] = useState<string | null>(isDemoMode ? "prototipo" : null);

  useEffect(() => {
    if (isDemoMode) return;
    let unsubscribe = () => {};
    let active = true;
    void (async () => {
      const [{ onAuthStateChanged }, { getFirebaseAuth, getDb }, { isAdminUser }] =
        await Promise.all([
          import("firebase/auth"),
          import("@/lib/firebase"),
          import("@/lib/data/firebase-provider"),
        ]);
      if (!active) return;
      unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (user) => {
        if (!user) {
          setEmail(null);
          setStatus("signed-out");
          return;
        }
        setEmail(user.email);
        const admin = await isAdminUser(getDb(), user.uid).catch(() => false);
        setStatus(admin ? "admin" : "not-admin");
      });
    })();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (userEmail: string, password: string) => {
    if (isDemoMode) return;
    const [{ signInWithEmailAndPassword }, { getFirebaseAuth }] = await Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase"),
    ]);
    await signInWithEmailAndPassword(getFirebaseAuth(), userEmail.trim(), password);
  }, []);

  const signOut = useCallback(async () => {
    if (isDemoMode) return;
    const [{ signOut: firebaseSignOut }, { getFirebaseAuth }] = await Promise.all([
      import("firebase/auth"),
      import("@/lib/firebase"),
    ]);
    await firebaseSignOut(getFirebaseAuth());
  }, []);

  const value = useMemo(
    () => ({ status, email, signIn, signOut }),
    [status, email, signIn, signOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requiere <AuthProvider>");
  return value;
}
