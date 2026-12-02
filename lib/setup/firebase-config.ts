import type { FirebaseOptions } from "firebase/app";

export const FIREBASE_KEYS = [
  "apiKey",
  "authDomain",
  "projectId",
  "storageBucket",
  "messagingSenderId",
  "appId",
] as const;

export type FirebaseKey = (typeof FIREBASE_KEYS)[number];

const REQUIRED: FirebaseKey[] = ["apiKey", "authDomain", "projectId", "appId"];

export const ENV_NAMES: Record<FirebaseKey, string> = {
  apiKey: "NEXT_PUBLIC_FIREBASE_API_KEY",
  authDomain: "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  projectId: "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  storageBucket: "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  messagingSenderId: "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  appId: "NEXT_PUBLIC_FIREBASE_APP_ID",
};

/** Caracteres que puede tener un valor de la config web de Firebase. */
export const CONFIG_VALUE_PATTERN = /^[A-Za-z0-9_.:\-]{1,200}$/;

export type ParseResult =
  | { ok: true; config: Record<FirebaseKey, string> }
  | { ok: false; error: string };

/**
 * Lee el bloque `firebaseConfig` tal como lo muestra la consola de Firebase
 * (objeto JS, JSON o solo las líneas clave: valor).
 */
export function parseFirebaseConfig(text: string): ParseResult {
  const found: Partial<Record<FirebaseKey, string>> = {};
  const pattern = /["']?(\w+)["']?\s*:\s*["']([^"'\n]+)["']/g;
  for (const [, key, value] of text.matchAll(pattern)) {
    if ((FIREBASE_KEYS as readonly string[]).includes(key)) {
      found[key as FirebaseKey] = value.trim();
    }
  }

  const missing = REQUIRED.filter((k) => !found[k]);
  if (missing.length === REQUIRED.length) {
    return {
      ok: false,
      error: "No encontramos la configuración. Pega el bloque completo de firebaseConfig.",
    };
  }
  if (missing.length > 0) {
    return { ok: false, error: `Faltan datos: ${missing.join(", ")}.` };
  }
  const invalid = FIREBASE_KEYS.filter((k) => found[k] && !CONFIG_VALUE_PATTERN.test(found[k]));
  if (invalid.length > 0) {
    return { ok: false, error: `Valores con caracteres inesperados: ${invalid.join(", ")}.` };
  }

  const config = Object.fromEntries(
    FIREBASE_KEYS.map((k) => [k, found[k] ?? ""]),
  ) as Record<FirebaseKey, string>;
  return { ok: true, config };
}

export function toFirebaseOptions(config: Record<FirebaseKey, string>): FirebaseOptions {
  return Object.fromEntries(
    FIREBASE_KEYS.filter((k) => config[k]).map((k) => [k, config[k]]),
  ) as FirebaseOptions;
}

export function envEntries(config: Record<FirebaseKey, string>): [string, string][] {
  return FIREBASE_KEYS.filter((k) => config[k]).map((k) => [ENV_NAMES[k], config[k]]);
}

/** Bloque listo para pegar en Vercel o en .env.local. */
export function envBlock(config: Record<FirebaseKey, string>): string {
  return envEntries(config)
    .map(([name, value]) => `${name}=${value}`)
    .join("\n");
}
