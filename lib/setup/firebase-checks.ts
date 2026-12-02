/**
 * Operaciones del asistente contra el Firebase de la productora, usando la
 * configuración pegada en el paso 2 (aún no existen variables de entorno).
 * Solo se ejecutan en el navegador.
 */
import type { FirebaseOptions } from "firebase/app";
import { authFor, firestoreFor, getSetupApp } from "@/lib/firebase";
import type { DemoState } from "@/lib/data/demo-provider";
import type { ProjectInput } from "@/types";

export type CheckResult = { ok: true; message?: string } | { ok: false; error: string };

const TIMEOUT_MS = 15_000;

function code(error: unknown): string {
  return (error as { code?: string })?.code ?? "";
}

function withTimeout<T>(promise: Promise<T>): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "timeout" })), TIMEOUT_MS),
    ),
  ]);
}

function firestoreError(error: unknown): string {
  switch (code(error)) {
    case "not-found":
      return "El proyecto no tiene base de datos Firestore. Créala en Firestore Database → Crear base de datos.";
    case "timeout":
    case "unavailable":
      return "Firestore no respondió. Revisa que la base de datos exista y tu conexión a internet.";
    case "invalid-argument":
      return "Firebase rechazó la configuración. Vuelve a copiarla desde la consola.";
    default:
      return `Firebase respondió con un error (${code(error) || "desconocido"}).`;
  }
}

async function services(config: FirebaseOptions) {
  const [app, firestore, auth] = await Promise.all([
    getSetupApp(config),
    import("firebase/firestore"),
    import("firebase/auth"),
  ]);
  return { app, firestore, auth, db: firestoreFor(app), authInstance: authFor(app) };
}

/** Paso 2: la configuración apunta a un proyecto con Firestore. */
export async function testConnection(config: FirebaseOptions): Promise<CheckResult> {
  try {
    const { firestore, db } = await services(config);
    await withTimeout(firestore.getDoc(firestore.doc(db, "settings", "site")));
    return { ok: true };
  } catch (error) {
    // Un rechazo por reglas también confirma que la base existe y responde.
    if (code(error) === "permission-denied") return { ok: true };
    return { ok: false, error: firestoreError(error) };
  }
}

/** Paso 3: las reglas publicadas permiten leer el sitio y bloquean escrituras anónimas. */
export async function verifyRules(config: FirebaseOptions): Promise<CheckResult> {
  const { firestore, db } = await services(config);
  try {
    await withTimeout(firestore.getDoc(firestore.doc(db, "settings", "site")));
  } catch (error) {
    if (code(error) === "permission-denied") {
      return {
        ok: false,
        error: "Las reglas aún no están publicadas: Firestore no deja leer la configuración del sitio. Pégalas y pulsa Publicar.",
      };
    }
    return { ok: false, error: firestoreError(error) };
  }

  const probe = firestore.doc(db, "projects", "verificacion-asistente");
  try {
    await withTimeout(firestore.setDoc(probe, { prueba: true }));
  } catch (error) {
    if (code(error) === "permission-denied") return { ok: true };
    return { ok: false, error: firestoreError(error) };
  }
  // La escritura pasó: la base está en "modo de prueba" (abierta a todos).
  await firestore.deleteDoc(probe).catch(() => undefined);
  return {
    ok: false,
    error: "Cualquiera puede escribir en tu base de datos (modo de prueba). Reemplaza las reglas por las de este paso y publícalas.",
  };
}

const AUTH_ERRORS: Record<string, string> = {
  "auth/operation-not-allowed":
    "El acceso con email y contraseña no está activado. Actívalo en Authentication → Sign-in method.",
  "auth/configuration-not-found":
    "Authentication no está configurado. Entra a Authentication en la consola y pulsa Comenzar.",
  "auth/invalid-email": "Escribe un email válido.",
  "auth/weak-password": "La contraseña es muy débil. Usa al menos 8 caracteres.",
  "auth/invalid-credential":
    "Ese email ya tiene una cuenta en este proyecto y la contraseña no coincide.",
  "auth/wrong-password":
    "Ese email ya tiene una cuenta en este proyecto y la contraseña no coincide.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos.",
  "auth/admin-restricted-operation":
    "El registro de usuarios está desactivado. Actívalo temporalmente en Authentication → Settings → User actions.",
};

function authError(error: unknown): string {
  const c = code(error);
  if (c.startsWith("auth/api-key") || c === "auth/invalid-api-key") {
    return "La apiKey no es válida. Vuelve al paso 2 y copia de nuevo la configuración.";
  }
  return AUTH_ERRORS[c] ?? `No se pudo crear la cuenta (${c || "error desconocido"}).`;
}

/** Paso 4: crea (o reutiliza) la cuenta y la registra como primer administrador. */
export async function createAdmin(
  config: FirebaseOptions,
  email: string,
  password: string,
): Promise<CheckResult> {
  const { auth, authInstance, db } = await services(config);
  let uid: string;
  try {
    uid = (await auth.createUserWithEmailAndPassword(authInstance, email, password)).user.uid;
  } catch (error) {
    if (code(error) !== "auth/email-already-in-use") return { ok: false, error: authError(error) };
    try {
      uid = (await auth.signInWithEmailAndPassword(authInstance, email, password)).user.uid;
    } catch (signInError) {
      return { ok: false, error: authError(signInError) };
    }
  }

  const { claimFirstAdmin, isAdminUser } = await import("@/lib/data/firebase-provider");
  try {
    await withTimeout(claimFirstAdmin(db, uid));
    return { ok: true };
  } catch (error) {
    if (code(error) !== "permission-denied") return { ok: false, error: firestoreError(error) };
    if (await isAdminUser(db, uid)) return { ok: true, message: "Esta cuenta ya era administradora." };
    await auth.signOut(authInstance);
    return {
      ok: false,
      error: "Este proyecto ya tiene otro administrador. Entra con esa cuenta o pide que te agregue.",
    };
  }
}

/** Email del administrador con sesión en la app del asistente, si hay. */
export async function currentSetupUser(config: FirebaseOptions): Promise<string | null> {
  const { authInstance } = await services(config);
  await authInstance.authStateReady();
  return authInstance.currentUser?.email ?? null;
}

export interface MigrationOptions {
  settings: boolean;
  projects: boolean;
}

export interface MigrationResult {
  settings: boolean;
  projects: number;
  skippedProjects: number;
}

/** Paso 5: sube el contenido del prototipo con la sesión de administrador. */
export async function migrateContent(
  config: FirebaseOptions,
  state: DemoState,
  options: MigrationOptions,
): Promise<MigrationResult> {
  const { db, authInstance } = await services(config);
  await authInstance.authStateReady();
  if (!authInstance.currentUser) {
    throw Object.assign(new Error("sin sesión"), { code: "unauthenticated" });
  }
  const { FirebaseProvider } = await import("@/lib/data/firebase-provider");
  const provider = new FirebaseProvider(db);
  const result: MigrationResult = { settings: false, projects: 0, skippedProjects: 0 };
  const idMap = new Map<string, string>();

  if (options.projects) {
    const existing = await provider.listProjects();
    if (existing.length > 0) {
      result.skippedProjects = state.projects.length;
    } else {
      const ordered = state.projects.toSorted((a, b) => a.order - b.order);
      for (const [order, p] of ordered.entries()) {
        const input: ProjectInput = {
          title: p.title,
          client: p.client,
          category: p.category,
          youtubeUrl: p.youtubeUrl,
          thumbnailUrl: p.thumbnailUrl,
          year: p.year,
          featured: p.featured,
          order,
        };
        idMap.set(p.id, await provider.saveProject(input));
        result.projects += 1;
      }
    }
  }

  if (options.settings) {
    const { updatedAt, ...settings } = state.settings;
    void updatedAt;
    await provider.saveSettings({
      ...settings,
      showreelProjectId: idMap.get(settings.showreelProjectId) ?? "",
    });
    result.settings = true;
  }
  return result;
}
