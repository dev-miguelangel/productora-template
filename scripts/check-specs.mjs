// Verificador determinista del flujo SDD. Comprueba, sin depender del criterio
// de un agente, que:
//   1. cada spec de docs/specs tenga metadatos válidos y criterios de aceptación;
//   2. cada criterio de una spec aprobada o implementada esté citado en un test;
//   3. ningún test cite una spec o un criterio que no existe;
//   4. los archivos del código usen kebab-case;
//   5. cada skill de .agents/skills tenga SKILL.md con name y description.
// Uso: node scripts/check-specs.mjs   (sale con código 1 si hay errores)
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const STATUSES = ["draft", "approved", "implemented"];
const SPEC_FILE_RE = /^(FEAT-\d{3})(-[a-z0-9]+(?:-[a-z0-9]+)*)?\.md$/;
const SPEC_EXTRA_FILES = new Set(["README.md", "_template.md"]);
const AC_SECTION_RE = /^##\s+Criterios de aceptación\s*$/im;
const AC_LINE_RE = /^\s*-\s+\*\*(AC-\d+)\*\*(\s*\(manual\))?/;
const TEST_TAG_RE = /\[(FEAT-\d{3})\/(AC-\d+)\]/g;
const TEST_FILE_RE = /\.test\.tsx?$/;
const KEBAB_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+)*$/;
// Segmentos especiales del App Router: (grupo), [param], [...param], _privado.
const NEXT_SEGMENT_RE = /^(?:\([a-z0-9-]+\)|\[(?:\.\.\.)?[a-zA-Z0-9]+\]|_[a-z0-9-]+)$/;

export const DEFAULT_CONFIG = {
  specsDir: "docs/specs",
  testRoots: ["lib", "tests", "app", "components"],
  kebabRoots: ["app", "components", "lib", "types", "scripts", "tests"],
  skillsDir: ".agents/skills",
};

/** Lee el bloque `---` inicial como pares clave: valor (sin dependencias). */
export function parseFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (kv) data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return data;
}

/** Criterios de la sección "Criterios de aceptación", hasta el siguiente `## `. */
export function parseCriteria(text) {
  const start = AC_SECTION_RE.exec(text);
  if (!start) return null;
  const rest = text.slice(start.index + start[0].length);
  const end = rest.search(/^##\s/m);
  const section = end === -1 ? rest : rest.slice(0, end);
  const criteria = [];
  for (const line of section.split(/\r?\n/)) {
    const m = AC_LINE_RE.exec(line);
    if (m) criteria.push({ id: m[1], manual: Boolean(m[2]) });
  }
  return criteria;
}

function walk(dir, onFile, onDir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      onDir?.(full, name);
      walk(full, onFile, onDir);
    } else {
      onFile(full, name);
    }
  }
}

function checkSpecFiles(root, config, errors) {
  const dir = join(root, config.specsDir);
  const specs = new Map();
  if (!existsSync(dir)) return specs;

  for (const name of readdirSync(dir).toSorted()) {
    const file = join(config.specsDir, name);
    if (SPEC_EXTRA_FILES.has(name) || statSync(join(dir, name)).isDirectory()) continue;
    const fileMatch = SPEC_FILE_RE.exec(name);
    if (!fileMatch) {
      errors.push(`${file}: el nombre debe ser FEAT-NNN.md o FEAT-NNN-descripcion-en-kebab-case.md`);
      continue;
    }
    const text = readFileSync(join(dir, name), "utf8");
    const meta = parseFrontmatter(text);
    if (!meta) {
      errors.push(`${file}: falta el bloque de metadatos (--- id, title, status, created ---)`);
      continue;
    }
    if (meta.id !== fileMatch[1]) {
      errors.push(`${file}: el id "${meta.id ?? ""}" no coincide con el nombre del archivo (${fileMatch[1]})`);
      continue;
    }
    if (specs.has(meta.id)) {
      errors.push(`${file}: el id ${meta.id} ya lo usa ${specs.get(meta.id).file}`);
      continue;
    }
    if (!meta.title) errors.push(`${file}: falta "title"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.created ?? "")) {
      errors.push(`${file}: "created" debe tener formato AAAA-MM-DD`);
    }
    if (!STATUSES.includes(meta.status)) {
      errors.push(`${file}: "status" debe ser ${STATUSES.join(", ")} (es "${meta.status ?? ""}")`);
      continue;
    }

    const criteria = parseCriteria(text);
    if (criteria === null) {
      errors.push(`${file}: falta la sección "## Criterios de aceptación"`);
      continue;
    }
    const seen = new Set();
    for (const c of criteria) {
      if (seen.has(c.id)) errors.push(`${file}: ${c.id} está repetido`);
      seen.add(c.id);
    }
    if (meta.status !== "draft" && criteria.length === 0) {
      errors.push(`${file}: una spec ${meta.status} necesita al menos un criterio (- **AC-1**: ...)`);
    }
    specs.set(meta.id, { file, status: meta.status, criteria });
  }
  return specs;
}

function collectTestTags(root, config) {
  const tags = [];
  for (const testRoot of config.testRoots) {
    walk(join(root, testRoot), (full, name) => {
      if (!TEST_FILE_RE.test(name)) return;
      const text = readFileSync(full, "utf8");
      const lines = text.split(/\r?\n/);
      lines.forEach((line, i) => {
        for (const m of line.matchAll(TEST_TAG_RE)) {
          tags.push({ spec: m[1], ac: m[2], where: `${relative(root, full)}:${i + 1}` });
        }
      });
    });
  }
  return tags;
}

function checkTraceability(specs, tags, errors, warnings) {
  for (const tag of tags) {
    const spec = specs.get(tag.spec);
    if (!spec) {
      errors.push(`${tag.where}: cita [${tag.spec}/${tag.ac}], pero no existe la spec ${tag.spec}`);
    } else if (!spec.criteria.some((c) => c.id === tag.ac)) {
      errors.push(`${tag.where}: cita [${tag.spec}/${tag.ac}], pero ${spec.file} no define ${tag.ac}`);
    }
  }
  for (const [id, spec] of specs) {
    if (spec.status === "draft") continue;
    for (const c of spec.criteria) {
      if (c.manual) continue;
      if (tags.some((t) => t.spec === id && t.ac === c.id)) continue;
      const msg = `${spec.file}: ${c.id} no tiene ningún test con [${id}/${c.id}] en su nombre`;
      if (spec.status === "implemented") errors.push(msg);
      else warnings.push(msg);
    }
  }
}

function checkKebabCase(root, config, errors) {
  for (const kebabRoot of config.kebabRoots) {
    const check = (full, name, isDir) => {
      if (KEBAB_RE.test(name)) return;
      if (isDir && kebabRoot === "app" && NEXT_SEGMENT_RE.test(name)) return;
      errors.push(`${relative(root, full)}: el nombre debe estar en kebab-case`);
    };
    walk(
      join(root, kebabRoot),
      (full, name) => check(full, name, false),
      (full, name) => check(full, name, true),
    );
  }
}

function checkSkills(root, config, errors) {
  const dir = join(root, config.skillsDir);
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir).toSorted()) {
    const skillDir = join(dir, name);
    if (!statSync(skillDir).isDirectory()) continue;
    const file = join(config.skillsDir, name, "SKILL.md");
    if (!existsSync(join(root, file))) {
      errors.push(`${file}: falta el archivo (cada skill necesita un SKILL.md)`);
      continue;
    }
    const meta = parseFrontmatter(readFileSync(join(root, file), "utf8"));
    if (!meta?.name || !meta.description) {
      errors.push(`${file}: los metadatos deben incluir "name" y "description"`);
    } else if (meta.name !== name) {
      errors.push(`${file}: "name" (${meta.name}) debe coincidir con la carpeta (${name})`);
    }
  }
}

/** Corre todas las comprobaciones sobre `root`. No escribe nada. */
export function checkSpecs(root, config = DEFAULT_CONFIG) {
  const errors = [];
  const warnings = [];
  const specs = checkSpecFiles(root, config, errors);
  checkTraceability(specs, collectTestTags(root, config), errors, warnings);
  checkKebabCase(root, config, errors);
  checkSkills(root, config, errors);
  const statuses = Object.fromEntries([...specs].map(([id, spec]) => [id, spec.status]));
  return { errors, warnings, specs: specs.size, statuses };
}

if (process.argv[1] && basename(process.argv[1]) === "check-specs.mjs") {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const { errors, warnings, specs } = checkSpecs(root);
  for (const w of warnings) console.warn(`aviso: ${w}`);
  for (const e of errors) console.error(`error: ${e}`);
  if (errors.length > 0) {
    console.error(`\ncheck:specs falló con ${errors.length} error(es).`);
    process.exit(1);
  }
  console.log(`check:specs ok (${specs} spec(s), ${warnings.length} aviso(s)).`);
}
