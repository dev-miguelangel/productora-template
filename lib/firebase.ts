import {
  deleteApp,
  getApp,
  getApps,
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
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

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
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
