import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { envBlock, parseFirebaseConfig } from "./firebase-config";
import { FIRESTORE_RULES } from "./firestore-rules";

const CONSOLE_SNIPPET = `
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD-ejemplo_123",
  authDomain: "mi-productora.firebaseapp.com",
  projectId: "mi-productora",
  storageBucket: "mi-productora.firebasestorage.app",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123def456"
};
`;

describe("parseFirebaseConfig", () => {
  it("lee el bloque tal como lo entrega la consola de Firebase", () => {
    const result = parseFirebaseConfig(CONSOLE_SNIPPET);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.config.projectId).toBe("mi-productora");
    expect(result.config.appId).toBe("1:1234567890:web:abc123def456");
  });

  it("acepta JSON", () => {
    const json = JSON.stringify({
      apiKey: "k",
      authDomain: "a.firebaseapp.com",
      projectId: "a",
      appId: "1:2:web:3",
    });
    expect(parseFirebaseConfig(json).ok).toBe(true);
  });

  it("indica qué datos faltan", () => {
    const result = parseFirebaseConfig(`apiKey: "k", projectId: "p"`);
    expect(result).toEqual({ ok: false, error: "Faltan datos: authDomain, appId." });
  });

  it("rechaza texto sin configuración", () => {
    expect(parseFirebaseConfig("hola").ok).toBe(false);
  });

  it("rechaza valores con caracteres extraños", () => {
    const result = parseFirebaseConfig(
      `apiKey: "k<script>", authDomain: "a", projectId: "p", appId: "1"`,
    );
    expect(result.ok).toBe(false);
  });
});

describe("envBlock", () => {
  it("genera las variables NEXT_PUBLIC_FIREBASE_*", () => {
    const result = parseFirebaseConfig(CONSOLE_SNIPPET);
    if (!result.ok) throw new Error("config inválida");
    const block = envBlock(result.config);
    expect(block.split("\n")).toHaveLength(6);
    expect(block).toContain("NEXT_PUBLIC_FIREBASE_PROJECT_ID=mi-productora");
  });
});

describe("reglas del asistente", () => {
  it("coinciden con firestore.rules (corre npm run sync:rules si falla)", () => {
    expect(FIRESTORE_RULES).toBe(readFileSync("firestore.rules", "utf8"));
  });
});
