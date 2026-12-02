import type { FirebaseOptions } from "firebase/app";

/**
 * Next.js inserta las variables NEXT_PUBLIC_* en el bundle al compilar,
 * por eso cada una se referencia de forma literal. Cambiarlas en Vercel
 * requiere un redeploy.
 */
export const envFirebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const REQUIRED_FIREBASE_KEYS = [
  "apiKey",
  "authDomain",
  "projectId",
  "appId",
] as const satisfies readonly (keyof FirebaseOptions)[];

export function isCompleteFirebaseConfig(config: FirebaseOptions): boolean {
  return REQUIRED_FIREBASE_KEYS.every(
    (key) => typeof config[key] === "string" && config[key].length > 0,
  );
}

export type AppMode = "demo" | "firebase";

/** "demo" = prototipo sin Firebase; "firebase" = proyecto habilitado. */
export const appMode: AppMode = isCompleteFirebaseConfig(envFirebaseConfig)
  ? "firebase"
  : "demo";

export const isDemoMode = appMode === "demo";
