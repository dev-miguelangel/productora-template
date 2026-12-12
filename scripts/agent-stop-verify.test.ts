import { describe, expect, it } from "vitest";
import { classifyFailures, shouldVerify, tail } from "./agent-stop-verify.mjs";

describe("shouldVerify", () => {
  it("verifica cuando hay cambios sin commit", () => {
    expect(shouldVerify({}, " M lib/x.ts\n")).toBe(true);
  });

  it("no verifica sin cambios", () => {
    expect(shouldVerify({}, "")).toBe(false);
    expect(shouldVerify({}, "\n")).toBe(false);
  });

  it("no bloquea de nuevo si el agente ya está respondiendo al hook", () => {
    expect(shouldVerify({ stop_hook_active: true }, " M lib/x.ts\n")).toBe(false);
  });
});

describe("tail", () => {
  it("devuelve solo las últimas líneas", () => {
    expect(tail("a\nb\nc\n", 2)).toBe("b\nc");
  });
});

describe("classifyFailures", () => {
  // Las etiquetas se arman por partes para que este archivo no cite specs reales.
  const tag = (spec: string): string => `[${spec}/AC-1]`;
  const statuses = { "FEAT-010": "approved", "FEAT-011": "implemented", "FEAT-012": "draft" };
  const file = (tests: { fullName: string; status: string }[], message = "") => ({
    testResults: [{ name: "lib/a.test.ts", message, assertionResults: tests }],
  });

  it("acepta como rojo esperado los tests que citan solo specs aprobadas", () => {
    const report = file([
      { fullName: `${tag("FEAT-010")} nuevo`, status: "failed" },
      { fullName: "otro test", status: "passed" },
    ]);
    expect(classifyFailures(report, statuses)).toEqual({
      expectedRed: [`${tag("FEAT-010")} nuevo`],
      blocking: [],
    });
  });

  it("bloquea los tests sin cita o de specs implementadas, en borrador o inexistentes", () => {
    const report = file([
      { fullName: "test existente que se rompió", status: "failed" },
      { fullName: `${tag("FEAT-011")} ya implementado`, status: "failed" },
      { fullName: `${tag("FEAT-012")} borrador`, status: "failed" },
      { fullName: `${tag("FEAT-099")} no existe`, status: "failed" },
      { fullName: `${tag("FEAT-010")} ${tag("FEAT-011")} mezcla`, status: "failed" },
    ]);
    const { expectedRed, blocking } = classifyFailures(report, statuses);
    expect(expectedRed).toEqual([]);
    expect(blocking).toHaveLength(5);
  });

  it("bloquea un archivo que no carga aunque sus tests citen una spec aprobada", () => {
    const report = file([], "Cannot find module './no-existe'\n  at x");
    expect(classifyFailures(report, statuses)).toEqual({
      expectedRed: [],
      blocking: ["lib/a.test.ts: Cannot find module './no-existe'"],
    });
  });
});
