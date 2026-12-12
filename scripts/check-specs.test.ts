import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkSpecs, parseCriteria, parseFrontmatter } from "./check-specs.mjs";

// Las etiquetas de los fixtures se arman por partes para que este archivo no
// cite specs reales (scripts/ tampoco está entre las carpetas que se revisan).
const tag = (spec: string, ac: string): string => `[${spec}/${ac}]`;

const spec = (status: string, criteria: string): string => `---
id: FEAT-001
title: Ejemplo
status: ${status}
created: 2026-12-12
---

# FEAT-001: Ejemplo

## Criterios de aceptación

${criteria}

## Casos borde

- **AC-9**: esto no es un criterio porque está fuera de la sección
`;

let root: string;

function write(path: string, content: string): void {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "check-specs-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("parseFrontmatter y parseCriteria", () => {
  it("lee metadatos y solo los criterios de su sección", () => {
    const text = spec("approved", "- **AC-1**: uno\n- **AC-2** (manual): dos");
    expect(parseFrontmatter(text)).toMatchObject({ id: "FEAT-001", status: "approved" });
    expect(parseCriteria(text)).toEqual([
      { id: "AC-1", manual: false },
      { id: "AC-2", manual: true },
    ]);
  });

  it("devuelve null sin metadatos ni sección de criterios", () => {
    expect(parseFrontmatter("# sin metadatos")).toBeNull();
    expect(parseCriteria("# sin sección")).toBeNull();
  });
});

describe("checkSpecs", () => {
  it("acepta una spec implementada con todos sus criterios automáticos testeados", () => {
    write("docs/specs/FEAT-001-ejemplo.md", spec("implemented", "- **AC-1**: uno\n- **AC-2** (manual): visual"));
    write("lib/x.test.ts", `it("${tag("FEAT-001", "AC-1")} hace algo", () => {});`);
    write(".agents/skills/mi-skill/SKILL.md", "---\nname: mi-skill\ndescription: algo\n---\n");
    const result = checkSpecs(root);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.specs).toBe(1);
    expect(result.statuses).toEqual({ "FEAT-001": "implemented" });
  });

  it("falla si una spec implementada tiene un criterio sin test, y solo avisa si está aprobada", () => {
    write("docs/specs/FEAT-001.md", spec("implemented", "- **AC-1**: uno"));
    expect(checkSpecs(root).errors).toEqual([
      expect.stringContaining("AC-1 no tiene ningún test"),
    ]);

    write("docs/specs/FEAT-001.md", spec("approved", "- **AC-1**: uno"));
    const approved = checkSpecs(root);
    expect(approved.errors).toEqual([]);
    expect(approved.warnings).toEqual([expect.stringContaining("AC-1 no tiene ningún test")]);
  });

  it("falla si un test cita una spec o un criterio que no existe", () => {
    write("docs/specs/FEAT-001.md", spec("draft", "- **AC-1**: uno"));
    write(
      "tests/y.test.ts",
      `it("${tag("FEAT-001", "AC-7")}", () => {});\nit("${tag("FEAT-002", "AC-1")}", () => {});`,
    );
    const { errors } = checkSpecs(root);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toMatch(/tests\/y\.test\.ts:1: .* no define AC-7/);
    expect(errors[1]).toMatch(/tests\/y\.test\.ts:2: .* no existe la spec FEAT-002/);
  });

  it("valida nombre, metadatos y criterios repetidos de las specs", () => {
    write("docs/specs/feat-1.md", "x");
    write("docs/specs/FEAT-002.md", spec("approved", "- **AC-1**: uno"));
    write("docs/specs/FEAT-003.md", spec("terminada", "- **AC-1**: uno").replace("FEAT-001", "FEAT-003"));
    write(
      "docs/specs/FEAT-004.md",
      spec("draft", "- **AC-1**: uno\n- **AC-1**: otra vez").replace("id: FEAT-001", "id: FEAT-004"),
    );
    write("docs/specs/FEAT-005.md", spec("approved", "").replace("id: FEAT-001", "id: FEAT-005"));
    const { errors } = checkSpecs(root);
    expect(errors).toEqual(
      expect.arrayContaining([
        expect.stringContaining("feat-1.md: el nombre debe ser"),
        expect.stringContaining('FEAT-002.md: el id "FEAT-001" no coincide'),
        expect.stringContaining('FEAT-003.md: "status" debe ser'),
        expect.stringContaining("FEAT-004.md: AC-1 está repetido"),
        expect.stringContaining("FEAT-005.md: una spec approved necesita al menos un criterio"),
      ]),
    );
  });

  it("exige kebab-case, salvo en los segmentos especiales del App Router", () => {
    write("components/MiBoton.tsx", "");
    write("lib/ok-file.test.ts", "");
    write("app/(panel)/[id]/page.tsx", "");
    write("app/api/[...slug]/route.ts", "");
    write("lib/(grupo)/x.ts", "");
    const { errors } = checkSpecs(root);
    expect(errors).toEqual([
      expect.stringContaining("components/MiBoton.tsx: el nombre debe estar en kebab-case"),
      expect.stringContaining("lib/(grupo): el nombre debe estar en kebab-case"),
    ]);
  });

  it("valida el SKILL.md de cada skill", () => {
    write(".agents/skills/sin-archivo/README.md", "");
    write(".agents/skills/sin-descripcion/SKILL.md", "---\nname: sin-descripcion\n---\n");
    write(".agents/skills/otro-nombre/SKILL.md", "---\nname: distinto\ndescription: x\n---\n");
    const { errors } = checkSpecs(root);
    expect(errors).toEqual([
      expect.stringContaining("otro-nombre/SKILL.md: \"name\" (distinto) debe coincidir"),
      expect.stringContaining("sin-archivo/SKILL.md: falta el archivo"),
      expect.stringContaining("sin-descripcion/SKILL.md: los metadatos deben incluir"),
    ]);
  });
});
