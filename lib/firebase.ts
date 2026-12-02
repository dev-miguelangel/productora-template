import {
  deleteApp,
  getApp,
  getApps,
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";
import { envFirebaseConfig, isCompleteFirebaseConfig } from "./mode";

/** App principal, configurada con las variables de entorno. */
export function getFirebaseApp(): FirebaseApp {
  if (!isCompleteFirebaseConfig(envFirebaseConfig)) {
    throw new Error(
      "Firebase no está configurado: faltan variables NEXT_PUBLIC_FIREBASE_*.",
    );
  }
  return getApps().some((a) => a.name === "[DEFAULT]")
    ? getApp()
    : initializeApp(envFirebaseConfig);
}

/**
 * Proyectos con ID "demo-*" en localhost usan los emuladores locales
 * (npm run emulators). Firebase reserva ese prefijo para pruebas sin nube.
 */
const connected = new WeakSet<object>();

export function usesEmulators(app: FirebaseApp): boolean {
  const isLocal =
    typeof window === "undefined"
      ? process.env.NODE_ENV === "development"
      : ["localhost", "127.0.0.1"].includes(window.location.hostname);
  return isLocal && String(app.options.projectId ?? "").startsWith("demo-");
}

export function firestoreFor(app: FirebaseApp): Firestore {
  const db = getFirestore(app);
  if (usesEmulators(app) && !connected.has(db)) {
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connected.add(db);
  }
  return db;
}

export function authFor(app: FirebaseApp): Auth {
  const auth = getAuth(app);
  if (usesEmulators(app) && !connected.has(auth)) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connected.add(auth);
  }
  return auth;
}

export function getDb(): Firestore {
  return firestoreFor(getFirebaseApp());
}

export function getFirebaseAuth(): Auth {
  return authFor(getFirebaseApp());
}

/**
 * App secundaria con una configuración pegada en el wizard, antes de que
 * existan las variables de entorno. Reemplaza la anterior si la config cambió.
 */
export async function getSetupApp(config: FirebaseOptions): Promise<FirebaseApp> {
  const name = "setup";
  const existing = getApps().find((a) => a.name === name);
  if (existing) {
    if (JSON.stringify(existing.options) === JSON.stringify(config)) return existing;
    await deleteApp(existing);
  }
  return initializeApp(config, name);
}
