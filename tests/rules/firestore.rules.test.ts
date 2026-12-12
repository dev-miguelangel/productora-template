/**
 * Pruebas de firestore.rules contra el emulador.
 * Ejecutar con: npm run test:rules
 *
 * Usan el mismo FirebaseProvider que la app, para garantizar que las
 * escrituras reales de la UI pasan las reglas.
 */
import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Firestore,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  claimFirstAdmin,
  FirebaseProvider,
  isAdminUser,
} from "@/lib/data/firebase-provider";
import { seedSettings } from "@/lib/demo/seed";
import type { ProjectInput, SiteSettingsInput } from "@/types";

let env: RulesTestEnvironment;

const ADMIN = "admin-uid";
const INTRUDER = "intruder-uid";

const validProject: ProjectInput = {
  type: "video",
  images: [],
  visible: true,
  title: "Proyecto",
  client: "Cliente",
  category: "Comercial",
  youtubeUrl: "https://youtu.be/aqz-KE-bpKQ",
  thumbnailUrl: "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg",
  year: 2026,
  featured: false,
  order: 0,
};

const settingsInput: SiteSettingsInput = (({ updatedAt, ...rest }) => {
  void updatedAt;
  return rest;
})(seedSettings);

function asDb(db: unknown): Firestore {
  return db as Firestore;
}
const anonDb = () => asDb(env.unauthenticatedContext().firestore());
const adminDb = () => asDb(env.authenticatedContext(ADMIN).firestore());
const intruderDb = () => asDb(env.authenticatedContext(INTRUDER).firestore());

async function seedAdmin() {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(asDb(ctx.firestore()), "settings/admins"), {
      uids: [ADMIN],
      createdAt: Timestamp.now(),
    });
  });
}

async function seedProject(id = "p1") {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(asDb(ctx.firestore()), "projects", id), {
      ...validProject,
      youtubeId: "aqz-KE-bpKQ",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  });
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-productora",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
  });
});

afterAll(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
});

describe("bootstrap del administrador", () => {
  it("el primer usuario puede registrarse como admin con su propio UID", async () => {
    await assertSucceeds(claimFirstAdmin(adminDb(), ADMIN));
    expect(await isAdminUser(adminDb(), ADMIN)).toBe(true);
  });

  it("no se puede registrar a otro UID como primer admin", async () => {
    await assertFails(claimFirstAdmin(intruderDb(), ADMIN));
  });

  it("un visitante sin sesión no puede registrarse como admin", async () => {
    await assertFails(
      setDoc(doc(anonDb(), "settings/admins"), { uids: ["x"], createdAt: serverTimestamp() }),
    );
  });

  it("una vez existe un admin, nadie más puede reclamar el rol", async () => {
    await seedAdmin();
    await assertFails(claimFirstAdmin(intruderDb(), INTRUDER));
    expect(await isAdminUser(intruderDb(), INTRUDER)).toBe(false);
  });

  it("el bootstrap no admite campos extra", async () => {
    await assertFails(
      setDoc(doc(adminDb(), "settings/admins"), {
        uids: [ADMIN],
        createdAt: serverTimestamp(),
        role: "superadmin",
      }),
    );
  });

  it("un admin no puede quitarse a sí mismo ni borrar la lista", async () => {
    await seedAdmin();
    await assertFails(updateDoc(doc(adminDb(), "settings/admins"), { uids: ["otro"] }));
    await assertFails(deleteDoc(doc(adminDb(), "settings/admins")));
  });

  it("un admin puede agregar a otro admin", async () => {
    await seedAdmin();
    await assertSucceeds(
      updateDoc(doc(adminDb(), "settings/admins"), { uids: [ADMIN, "otro"] }),
    );
  });

  it("la lista de admins no es pública", async () => {
    await seedAdmin();
    await assertFails(getDoc(doc(anonDb(), "settings/admins")));
    await assertFails(getDoc(doc(intruderDb(), "settings/admins")));
  });
});

describe("projects", () => {
  beforeEach(seedAdmin);

  it("lectura pública", async () => {
    await seedProject();
    const provider = new FirebaseProvider(anonDb());
    await assertSucceeds(provider.listProjects());
    expect(await provider.listProjects()).toHaveLength(1);
  });

  it("el admin crea, edita, reordena y elimina con el provider", async () => {
    const provider = new FirebaseProvider(adminDb());
    const id = await assertSucceeds(provider.saveProject(validProject));
    await assertSucceeds(provider.saveProject({ ...validProject, title: "Editado" }, id));
    const second = await provider.saveProject({ ...validProject, order: 1 });
    await assertSucceeds(provider.reorderProjects([second, id]));
    const list = await provider.listProjects();
    expect(list.map((p) => p.id)).toEqual([second, id]);
    expect(list[1].title).toBe("Editado");
    await assertSucceeds(provider.deleteProject(id));
  });

  it("sin sesión o sin rol admin no se puede escribir", async () => {
    await assertFails(new FirebaseProvider(anonDb()).saveProject(validProject));
    await assertFails(new FirebaseProvider(intruderDb()).saveProject(validProject));
    await seedProject();
    await assertFails(updateDoc(doc(intruderDb(), "projects/p1"), { featured: true }));
    await assertFails(deleteDoc(doc(anonDb(), "projects/p1")));
  });

  it("el admin no puede agregar campos extra ni cambiar createdAt", async () => {
    await seedProject();
    await assertFails(
      updateDoc(doc(adminDb(), "projects/p1"), { hack: true, updatedAt: serverTimestamp() }),
    );
    await assertFails(
      updateDoc(doc(adminDb(), "projects/p1"), {
        createdAt: Timestamp.fromMillis(0),
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("rechaza tipos y tamaños inválidos", async () => {
    await seedProject();
    const ref = doc(adminDb(), "projects/p1");
    await assertFails(updateDoc(ref, { year: "2026", updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { title: "x".repeat(121), updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(ref, { youtubeId: "corto", updatedAt: serverTimestamp() }));
    await assertFails(
      updateDoc(ref, { thumbnailUrl: "javascript:alert(1)", updatedAt: serverTimestamp() }),
    );
  });
});

describe("projects: ocultos", () => {
  beforeEach(async () => {
    await seedAdmin();
    await seedProject("visible");
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(asDb(ctx.firestore()), "projects", "oculto"), {
        ...validProject,
        visible: false,
        youtubeId: "aqz-KE-bpKQ",
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });
  });

  it("[FEAT-001/AC-2] el público solo ve los visibles", async () => {
    const list = await assertSucceeds(new FirebaseProvider(anonDb()).listProjects());
    expect(list.map((p) => p.id)).toEqual(["visible"]);
  });

  it("[FEAT-001/AC-3] un trabajo oculto no se lee por enlace directo ni con una consulta sin filtro", async () => {
    await assertFails(getDoc(doc(anonDb(), "projects/oculto")));
    await assertSucceeds(getDoc(doc(anonDb(), "projects/visible")));
    await assertFails(getDocs(collection(anonDb(), "projects")));
    await assertFails(getDocs(collection(intruderDb(), "projects")));
  });

  it("[FEAT-001/AC-4] el admin ve todos y puede mostrar u ocultar", async () => {
    const provider = new FirebaseProvider(adminDb());
    const all = await assertSucceeds(provider.listProjects({ includeHidden: true }));
    expect(all.map((p) => p.id).sort()).toEqual(["oculto", "visible"]);
    const hidden = all.find((p) => p.id === "oculto")!;
    await assertSucceeds(
      provider.saveProject({ ...validProject, visible: true, thumbnailUrl: hidden.thumbnailUrl }, "oculto"),
    );
    expect(await new FirebaseProvider(anonDb()).listProjects()).toHaveLength(2);
  });

  it("[FEAT-001/AC-5] visible debe ser booleano", async () => {
    await assertFails(
      updateDoc(doc(adminDb(), "projects/visible"), { visible: "no", updatedAt: serverTimestamp() }),
    );
  });
});

describe("projects: fotografía", () => {
  beforeEach(seedAdmin);

  const photoProject: ProjectInput = {
    ...validProject,
    type: "photo",
    youtubeUrl: "",
    thumbnailUrl: "",
    images: ["https://picsum.photos/id/1015/1600/1067", "https://picsum.photos/id/1036/1600/1067"],
  };

  it("el admin crea y edita un trabajo fotográfico con el provider", async () => {
    const provider = new FirebaseProvider(adminDb());
    const id = await assertSucceeds(provider.saveProject(photoProject));
    const saved = await provider.getProject(id);
    expect(saved?.type).toBe("photo");
    expect(saved?.images).toHaveLength(2);
    expect(saved?.thumbnailUrl).toBe(photoProject.images[0]);
    await assertSucceeds(
      provider.saveProject({ ...photoProject, images: [photoProject.images[1]] }, id),
    );
  });

  it("rechaza fotografía sin fotos, con más de 30 o con datos de video", async () => {
    const col = collection(adminDb(), "projects");
    const base = {
      ...photoProject,
      youtubeId: "",
      thumbnailUrl: photoProject.images[0],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await assertFails(addDoc(col, { ...base, images: [] }));
    await assertFails(addDoc(col, { ...base, images: Array.from({ length: 31 }, (_, i) => `https://x.cl/${i}.jpg`) }));
    await assertFails(addDoc(col, { ...base, youtubeId: "aqz-KE-bpKQ" }));
    await assertFails(addDoc(col, { ...base, type: "audio" }));
    await assertSucceeds(addDoc(col, base));
  });

  it("un video no puede traer fotos", async () => {
    await assertFails(
      addDoc(collection(adminDb(), "projects"), {
        ...validProject,
        youtubeId: "aqz-KE-bpKQ",
        images: ["https://x.cl/1.jpg"],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  });

  it("los proyectos antiguos sin type ni images siguen funcionando", async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      const { type, images, ...legacy } = validProject;
      void type;
      void images;
      await setDoc(doc(asDb(ctx.firestore()), "projects", "antiguo"), {
        ...legacy,
        youtubeId: "aqz-KE-bpKQ",
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });
    const provider = new FirebaseProvider(adminDb());
    expect((await provider.getProject("antiguo"))?.type).toBe("video");
    await assertSucceeds(provider.reorderProjects(["antiguo"]));
  });
});

describe("projectStats", () => {
  beforeEach(async () => {
    await seedAdmin();
    await seedProject();
  });

  it("un visitante incrementa las vistas de a una", async () => {
    const provider = new FirebaseProvider(anonDb());
    await assertSucceeds(provider.incrementViews("p1"));
    await assertSucceeds(provider.incrementViews("p1"));
    expect(await new FirebaseProvider(adminDb()).getViews()).toEqual({ p1: 2 });
  });

  it("no se puede fijar un valor arbitrario ni agregar campos", async () => {
    await assertFails(setDoc(doc(anonDb(), "projectStats/p1"), { views: 1000 }));
    await new FirebaseProvider(anonDb()).incrementViews("p1");
    await assertFails(setDoc(doc(anonDb(), "projectStats/p1"), { views: 50 }));
    await assertFails(updateDoc(doc(anonDb(), "projectStats/p1"), { views: 2, x: 1 }));
  });

  it("no se crean contadores de proyectos inexistentes", async () => {
    await assertFails(new FirebaseProvider(anonDb()).incrementViews("no-existe"));
  });

  it("las estadísticas solo las lee el admin", async () => {
    await assertFails(getDocs(collection(anonDb(), "projectStats")));
    await assertSucceeds(getDocs(collection(adminDb(), "projectStats")));
  });
});

describe("settings/site", () => {
  beforeEach(seedAdmin);

  it("el admin guarda y cualquiera lee", async () => {
    await assertSucceeds(new FirebaseProvider(adminDb()).saveSettings(settingsInput));
    const settings = await new FirebaseProvider(anonDb()).getSettings();
    expect(settings.siteName).toBe(seedSettings.siteName);
  });

  it("sin rol admin no se puede escribir", async () => {
    await assertFails(new FirebaseProvider(intruderDb()).saveSettings(settingsInput));
  });

  it("guarda el diseño elegido y acepta configuraciones antiguas sin diseño", async () => {
    const provider = new FirebaseProvider(adminDb());
    await assertSucceeds(provider.saveSettings({ ...settingsInput, layout: "editorial" }));
    expect((await provider.getSettings()).layout).toBe("editorial");

    const { layout, ...legacy } = settingsInput;
    void layout;
    await assertSucceeds(setDoc(doc(adminDb(), "settings/site"), { ...legacy, updatedAt: serverTimestamp() }));
    expect((await provider.getSettings()).layout).toBe("cinema");
  });

  it("rechaza datos inválidos aunque venga del admin", async () => {
    const ref = doc(adminDb(), "settings/site");
    const base = { ...settingsInput, updatedAt: serverTimestamp() };
    await assertFails(setDoc(ref, { ...base, theme: "neon" }));
    await assertFails(setDoc(ref, { ...base, layout: "carrusel" }));
    await assertFails(setDoc(ref, { ...base, accentColor: "red" }));
    await assertFails(setDoc(ref, { ...base, extra: 1 }));
    await assertFails(
      setDoc(ref, { ...base, socials: { ...base.socials, instagram: "javascript:x" } }),
    );
    await assertFails(setDoc(ref, { ...base, socials: { ...base.socials, myspace: "" } }));
  });

  it("no hay otros documentos en settings", async () => {
    await assertFails(setDoc(doc(adminDb(), "settings/otro"), { a: 1 }));
    await assertFails(getDoc(doc(anonDb(), "settings/otro")));
  });
});

describe("messages", () => {
  beforeEach(seedAdmin);

  const message = {
    name: "Ana",
    email: "ana@ejemplo.com",
    projectType: "Videoclip",
    message: "Hola",
  };

  it("un visitante envía un mensaje con el provider", async () => {
    await assertSucceeds(new FirebaseProvider(anonDb()).addMessage(message));
  });

  it("el admin lista, marca como leído y elimina", async () => {
    await new FirebaseProvider(anonDb()).addMessage(message);
    const provider = new FirebaseProvider(adminDb());
    const [first] = await assertSucceeds(provider.listMessages());
    await assertSucceeds(provider.setMessageRead(first.id, true));
    expect((await provider.listMessages())[0].read).toBe(true);
    await assertSucceeds(provider.deleteMessage(first.id));
  });

  it("los mensajes (con emails) no son públicos", async () => {
    await new FirebaseProvider(anonDb()).addMessage(message);
    await assertFails(getDocs(collection(anonDb(), "messages")));
    await assertFails(getDocs(collection(intruderDb(), "messages")));
  });

  it("rechaza mensajes manipulados", async () => {
    const col = collection(anonDb(), "messages");
    const base = { ...message, read: false, createdAt: serverTimestamp() };
    await assertFails(addDoc(col, { ...base, read: true }));
    await assertFails(addDoc(col, { ...base, createdAt: Timestamp.fromMillis(0) }));
    await assertFails(addDoc(col, { ...base, email: "no-es-email" }));
    await assertFails(addDoc(col, { ...base, message: "x".repeat(5001) }));
    await assertFails(addDoc(col, { ...base, spam: "x" }));
  });

  it("el admin solo puede cambiar el campo read", async () => {
    await new FirebaseProvider(anonDb()).addMessage(message);
    const [first] = await new FirebaseProvider(adminDb()).listMessages();
    await assertFails(updateDoc(doc(adminDb(), "messages", first.id), { message: "otro" }));
    await assertFails(updateDoc(doc(anonDb(), "messages", first.id), { read: true }));
  });
});
