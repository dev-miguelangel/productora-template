// Hook "Stop" de Claude Code (.claude/settings.json): antes de que el agente
// dé su turno por terminado, corre `npm run verify` si hay cambios sin commit.
// Si falla, sale con código 2 y Claude Code le devuelve el error al agente
// para que lo corrija en lugar de terminar.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const OUTPUT_TAIL_LINES = 80;

/**
 * Decide si hay que verificar.
 * @param {{ stop_hook_active?: boolean }} input JSON que Claude Code envía por stdin.
 * @param {string} gitStatus salida de `git status --porcelain`.
 */
export function shouldVerify(input, gitStatus) {
  // Si el agente ya está reaccionando a este mismo hook, no se bloquea otra vez:
  // evita un ciclo infinito cuando el error no se puede corregir solo.
  if (input.stop_hook_active === true) return false;
  return gitStatus.trim().length > 0;
}

/** Últimas líneas de la salida, para no inundar el contexto del agente. */
export function tail(text, lines = OUTPUT_TAIL_LINES) {
  return text.trimEnd().split(/\r?\n/).slice(-lines).join("\n");
}

function readStdin() {
  try {
    const raw = readFileSync(0, "utf8");
    return raw.trim() ? JSON.parse(raw) : {};
  } catch (error) {
    console.error(`agent-stop-verify: no se pudo leer la entrada del hook (${String(error)}); se verifica igual.`);
    return {};
  }
}

if (process.argv[1] && basename(process.argv[1]) === "agent-stop-verify.mjs") {
  const status = spawnSync("git", ["status", "--porcelain"], { encoding: "utf8" });
  if (!shouldVerify(readStdin(), status.stdout ?? "")) process.exit(0);

  const result = spawnSync("npm", ["run", "--silent", "verify"], { encoding: "utf8" });
  if (result.status === 0) process.exit(0);

  console.error(
    "npm run verify falló. La tarea no está terminada: corrige estos errores " +
      "(sin desactivar reglas ni tests) y vuelve a correr npm run verify.\n\n" +
      tail(`${result.stdout ?? ""}\n${result.stderr ?? ""}`),
  );
  process.exit(2);
}
