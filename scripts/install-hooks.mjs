// Activa los hooks de .githooks en este clon (npm install corre este script
// como "prepare"). No hace nada en CI, en Vercel ni fuera de un repositorio git.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

if (process.env.CI || process.env.VERCEL || !existsSync(".git")) {
  process.exit(0);
}

try {
  execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "ignore" });
  console.log("Hooks de git activados (.githooks).");
} catch (error) {
  // Sin git disponible no hay hooks que activar; la instalación sigue.
  console.warn(`No se pudieron activar los hooks de git: ${String(error)}`);
}
