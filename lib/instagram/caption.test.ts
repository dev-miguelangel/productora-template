import { describe, expect, it } from "vitest";
import { buildCaption, buildHashtags, toHashtag } from "./caption";

const project = { title: "Spring", client: "Blender Studio", category: "Videoclip", year: 2019 };

describe("toHashtag", () => {
  it("quita tildes, espacios y símbolos", () => {
    expect(toHashtag("NN-producciones")).toBe("nnproducciones");
    expect(toHashtag("Producción Ágil 2026")).toBe("produccionagil2026");
    expect(toHashtag("Año ñandú")).toBe("anonandu");
  });
});

describe("buildHashtags", () => {
  it("incluye la marca, la categoría y los generales, sin repetir", () => {
    const tags = buildHashtags(project, "NN-producciones");
    expect(tags[0]).toBe("#nnproducciones");
    expect(tags).toContain("#videoclip");
    expect(tags).toContain("#produccionaudiovisual");
    expect(new Set(tags).size).toBe(tags.length);
  });

  it("usa la categoría como hashtag si no es una conocida", () => {
    expect(buildHashtags({ category: "Animación 3D" }, "Studio")).toContain("#animacion3d");
  });
});

describe("fotografía", () => {
  it("usa el texto y los hashtags de fotografía", () => {
    const caption = buildCaption({ ...project, type: "photo" }, { siteName: "Studio" }, "u");
    expect(caption).toContain("Nueva sesión de fotos: Spring");
    expect(caption).toContain("galería completa");
    expect(caption).toContain("#fotografia");
  });
});

describe("buildCaption", () => {
  it("arma el texto con título, cliente, crédito, enlace y hashtags", () => {
    const caption = buildCaption(project, { siteName: "NN-producciones" }, "https://x.cl/?proyecto=1");
    expect(caption).toContain("Nuevo proyecto: Spring");
    expect(caption).toContain("Cliente: Blender Studio");
    expect(caption).toContain("Producción: NN-producciones");
    expect(caption).toContain("https://x.cl/?proyecto=1");
    expect(caption.trim().split("\n").at(-1)).toMatch(/^#nnproducciones /);
  });

  it("omite la línea de cliente si no hay", () => {
    const caption = buildCaption({ ...project, client: "" }, { siteName: "X" }, "u");
    expect(caption).not.toContain("Cliente:");
  });
});
