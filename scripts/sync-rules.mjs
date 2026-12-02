// Copia firestore.rules a lib/setup/firestore-rules.ts para que el asistente
// /setup muestre exactamente las reglas del repositorio. Corre antes de dev y build.
import { readFileSync, writeFileSync } from "node:fs";

const rules = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
const out = `// Generado por scripts/sync-rules.mjs desde firestore.rules. No editar a mano.
export const FIRESTORE_RULES = ${JSON.stringify(rules)};
`;
writeFileSync(new URL("../lib/setup/firestore-rules.ts", import.meta.url), out);
