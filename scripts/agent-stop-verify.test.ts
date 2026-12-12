import { describe, expect, it } from "vitest";
import { shouldVerify, tail } from "./agent-stop-verify.mjs";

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
