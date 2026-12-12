// Hook "Stop" de Claude Code (.claude/settings.json): antes de que el agente
// dé su turno por terminado, verifica el proyecto si hay cambios sin commit.
// Si algo falla, sale con código 2 y Claude Code le devuelve el error al agente
// para que lo corrija en lugar de terminar.
//
// Corre lo mismo que `npm run verify` (lint, tipos, check:specs y tests), con
// una excepción determinista para la fase roja de TDD (skill spec-tests): se
// permite terminar con tests fallando solo si TODOS los que fallan citan
// [FEAT-NNN/AC-n] de specs en estado `approved` (aún no implementadas).
// El hook de git pre-commit no tiene esta excepción: no se hace commit en rojo.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkSpecs } from "./check-specs.mjs";

const OUTPUT_TAIL_LINES = 80;
const TEST_TAG_RE = /\[(FEAT-\d{3})\/AC-\d+\]/g;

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

/**
 * Separa los fallos de un reporte JSON de Vitest en rojo esperado (fase
 * spec-tests) y fallos que bloquean.
 * @param {{ testResults?: { name: string, message?: string, assertionResults?: { fullName: string, status: string }[] }[] }} report
 * @param {Record<string, string>} statuses estado de cada spec, por id.
 * @returns {{ expectedRed: string[], blocking: string[] }}
 */
export function classifyFailures(report, statuses) {
  const expectedRed = [];
  const blocking = [];
  for (const file of report.testResults ?? []) {
    // Un archivo que no carga (import roto, error en beforeAll) nunca es un
    // rojo válido: el test debe fallar por su aserción.
    if (file.message) blocking.push(`${file.name}: ${file.message.split("\n")[0]}`);
    for (const test of file.assertionResults ?? []) {
      if (test.status !== "failed") continue;
      const specs = [...test.fullName.matchAll(TEST_TAG_RE)].map((m) => m[1]);
      const isRed = specs.length > 0 && specs.every((id) => statuses[id] === "approved");
      (isRed ? expectedRed : blocking).push(test.fullName);
    }
  }
  return { expectedRed, blocking };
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

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  return { ok: result.status === 0, output: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

/** Informa al agente por qué no puede terminar. Devuelve el código de salida. */
function block(reason, output) {
  console.error(
    `${reason} La tarea no está terminada: corrige la causa (sin desactivar ` +
      "reglas, tests ni hooks) y vuelve a correr npm run verify.\n\n" +
      tail(output),
  );
  return 2;
}

/** @returns {number} 0 para dejar terminar al agente, 2 para bloquearlo. */
function main() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const status = spawnSync("git", ["status", "--porcelain"], { encoding: "utf8", cwd: root });
  if (!shouldVerify(readStdin(), status.stdout ?? "")) return 0;
  process.chdir(root);

  for (const script of ["lint", "typecheck", "check:specs"]) {
    const result = run("npm", ["run", "--silent", script]);
    if (!result.ok) return block(`npm run ${script} falló.`, result.output);
  }

  const dir = mkdtempSync(join(tmpdir(), "agent-stop-verify-"));
  try {
    const reportFile = join(dir, "vitest.json");
    const tests = run("npx", ["vitest", "run", "lib", "scripts", "--reporter=json", `--outputFile=${reportFile}`]);
    if (tests.ok) return 0;

    let report;
    try {
      report = JSON.parse(readFileSync(reportFile, "utf8"));
    } catch (error) {
      return block(`npm test falló y no se pudo leer su reporte (${String(error)}).`, tests.output);
    }
    const { expectedRed, blocking } = classifyFailures(report, checkSpecs(root).statuses);
    if (blocking.length > 0) {
      return block(`npm test falló:\n- ${blocking.join("\n- ")}\n`, run("npm", ["test"]).output);
    }
    console.log(
      `Fase roja de TDD: ${expectedRed.length} test(s) de specs aprobadas fallan, como se espera ` +
        "antes de implementar. No hagas commit hasta que pasen (skill spec-implement).",
    );
    return 0;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && basename(process.argv[1]) === "agent-stop-verify.mjs") {
  process.exitCode = main();
}
