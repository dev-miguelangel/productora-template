import { describe, expect, it } from "vitest";
import type { ProjectInput } from "@/types";
import { ValidationError } from "./types";
import { normalizeProject, splitImageUrls } from "./validation";

const base: ProjectInput = {
  type: "video",
  title: "Proyecto",
  client: "",
  category: "Comercial",
  youtubeUrl: "https://youtu.be/aqz-KE-bpKQ",
  thumbnailUrl: "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg",
  images: [],
  year: 2026,
  featured: false,
  visible: true,
  order: 0,
};

const photo: ProjectInput = {
  ...base,
  type: "photo",
  youtubeUrl: "",
  thumbnailUrl: "",
  images: ["https://x.cl/1.jpg", "https://x.cl/2.jpg"],
};

describe("normalizeProject", () => {
  it("video: deriva el id y vacía las fotos", () => {
    const result = normalizeProject({ ...base, images: ["https://x.cl/1.jpg"] });
    expect(result.youtubeId).toBe("aqz-KE-bpKQ");
    expect(result.images).toEqual([]);
  });

  it("fotografía: usa la primera foto como portada y limpia los datos de video", () => {
    const result = normalizeProject({ ...photo, youtubeUrl: "https://youtu.be/aqz-KE-bpKQ" });
    expect(result.thumbnailUrl).toBe("https://x.cl/1.jpg");
    expect(result.youtubeUrl).toBe("");
    expect(result.youtubeId).toBe("");
  });

  it("fotografía: respeta la portada elegida y quita duplicados", () => {
    const result = normalizeProject({
      ...photo,
      thumbnailUrl: "https://x.cl/2.jpg",
      images: ["https://x.cl/1.jpg", "https://x.cl/2.jpg", "https://x.cl/1.jpg"],
    });
    expect(result.thumbnailUrl).toBe("https://x.cl/2.jpg");
    expect(result.images).toHaveLength(2);
  });

  it("fotografía: exige entre 1 y 30 fotos con URL válida", () => {
    expect(() => normalizeProject({ ...photo, images: [] })).toThrow(ValidationError);
    expect(() =>
      normalizeProject({ ...photo, images: Array.from({ length: 31 }, (_, i) => `https://x.cl/${i}.jpg`) }),
    ).toThrow(/máximo 30/);
    expect(() => normalizeProject({ ...photo, images: ["javascript:alert(1)"] })).toThrow(/https/);
  });

  it("acepta datos antiguos sin type como video", () => {
    const { type, ...legacy } = base;
    void type;
    expect(normalizeProject(legacy as ProjectInput).type).toBe("video");
  });
});

describe("visible", () => {
  it("[FEAT-001/AC-1] se conserva oculto y los datos sin el campo son visibles", () => {
    expect(normalizeProject({ ...base, visible: false }).visible).toBe(false);
    const { visible, ...legacy } = base;
    void visible;
    expect(normalizeProject(legacy as ProjectInput).visible).toBe(true);
  });
});

describe("splitImageUrls", () => {
  it("separa por líneas, espacios y comas", () => {
    expect(splitImageUrls("https://a.cl/1.jpg\n https://a.cl/2.jpg, https://a.cl/3.jpg\n\n")).toEqual([
      "https://a.cl/1.jpg",
      "https://a.cl/2.jpg",
      "https://a.cl/3.jpg",
    ]);
  });
});
