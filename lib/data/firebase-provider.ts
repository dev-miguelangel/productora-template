import { seedSettings } from "@/lib/demo/seed";
import type {
  Message,
  MessageInput,
  Project,
  ProjectInput,
  ProjectViews,
  SiteSettings,
  SiteSettingsInput,
} from "@/types";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from "firebase/firestore";
import type { DataProvider } from "./types";
import { normalizeMessage, normalizeProject, normalizeSettings } from "./validation";

export const COLLECTIONS = {
  projects: "projects",
  projectStats: "projectStats",
  settings: "settings",
  messages: "messages",
} as const;

export const SITE_SETTINGS_DOC = "site";
export const ADMINS_DOC = "admins";

/** Configuración usada cuando un proyecto recién habilitado aún no guardó la suya. */
export const DEFAULT_SETTINGS: SiteSettings = {
  ...seedSettings,
  siteName: "Mi productora",
  showreelProjectId: "",
  updatedAt: 0,
};

function millis(value: unknown): number {
  return value instanceof Timestamp ? value.toMillis() : 0;
}

function toProject(id: string, d: DocumentData): Project {
  return {
    id,
    // Documentos anteriores a la fotografía no tienen `type` ni `images`.
    type: d.type === "photo" ? "photo" : "video",
    images: Array.isArray(d.images) ? d.images : [],
    visible: d.visible !== false,
    title: d.title,
    client: d.client,
    category: d.category,
    youtubeUrl: d.youtubeUrl,
    youtubeId: d.youtubeId,
    thumbnailUrl: d.thumbnailUrl,
    year: d.year,
    featured: d.featured,
    order: d.order,
    createdAt: millis(d.createdAt),
    updatedAt: millis(d.updatedAt),
  };
}

function toMessage(id: string, d: DocumentData): Message {
  return {
    id,
    name: d.name,
    email: d.email,
    projectType: d.projectType,
    message: d.message,
    read: d.read,
    createdAt: millis(d.createdAt),
  };
}

export class FirebaseProvider implements DataProvider {
  readonly mode = "firebase" as const;

  constructor(private readonly db: Firestore) {}

  async listProjects({ includeHidden = false } = {}): Promise<Project[]> {
    const projects = collection(this.db, COLLECTIONS.projects);
    if (includeHidden) {
      // Solo un admin puede listar también los ocultos (lo exigen las reglas).
      const snap = await getDocs(query(projects, orderBy("order", "asc")));
      return snap.docs.map((d) => toProject(d.id, d.data()));
    }
    // El público solo puede pedir los visibles. Se ordena aquí para no
    // necesitar un índice compuesto (visible + order) en Firestore.
    const snap = await getDocs(query(projects, where("visible", "==", true)));
    return snap.docs.map((d) => toProject(d.id, d.data())).toSorted((a, b) => a.order - b.order);
  }

  async getProject(id: string): Promise<Project | null> {
    const snap = await getDoc(doc(this.db, COLLECTIONS.projects, id));
    return snap.exists() ? toProject(snap.id, snap.data()) : null;
  }

  async saveProject(input: ProjectInput, id?: string): Promise<string> {
    const data = normalizeProject(input);
    if (id) {
      await updateDoc(doc(this.db, COLLECTIONS.projects, id), {
        ...data,
        updatedAt: serverTimestamp(),
      });
      return id;
    }
    const ref = doc(collection(this.db, COLLECTIONS.projects));
    await setDoc(ref, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  }

  async deleteProject(id: string): Promise<void> {
    const batch = writeBatch(this.db);
    batch.delete(doc(this.db, COLLECTIONS.projects, id));
    batch.delete(doc(this.db, COLLECTIONS.projectStats, id));
    await batch.commit();
  }

  async reorderProjects(orderedIds: string[]): Promise<void> {
    // Un batch admite 500 escrituras; un portafolio no debería acercarse.
    const batch = writeBatch(this.db);
    orderedIds.forEach((id, position) => {
      batch.update(doc(this.db, COLLECTIONS.projects, id), {
        order: position,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }

  async incrementViews(projectId: string): Promise<void> {
    await setDoc(
      doc(this.db, COLLECTIONS.projectStats, projectId),
      { views: increment(1) },
      { merge: true },
    );
  }

  async getViews(): Promise<ProjectViews> {
    const snap = await getDocs(collection(this.db, COLLECTIONS.projectStats));
    return Object.fromEntries(snap.docs.map((d) => [d.id, Number(d.data().views) || 0]));
  }

  async getSettings(): Promise<SiteSettings> {
    const snap = await getDoc(doc(this.db, COLLECTIONS.settings, SITE_SETTINGS_DOC));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    const d = snap.data();
    return {
      ...DEFAULT_SETTINGS,
      ...d,
      socials: { ...DEFAULT_SETTINGS.socials, ...d.socials },
      updatedAt: millis(d.updatedAt),
    } as SiteSettings;
  }

  async saveSettings(input: SiteSettingsInput): Promise<void> {
    const data = normalizeSettings(input);
    await setDoc(doc(this.db, COLLECTIONS.settings, SITE_SETTINGS_DOC), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  }

  async addMessage(input: MessageInput): Promise<void> {
    const data = normalizeMessage(input);
    await addDoc(collection(this.db, COLLECTIONS.messages), {
      ...data,
      read: false,
      createdAt: serverTimestamp(),
    });
  }

  async listMessages(): Promise<Message[]> {
    const snap = await getDocs(
      query(collection(this.db, COLLECTIONS.messages), orderBy("createdAt", "desc")),
    );
    return snap.docs.map((d) => toMessage(d.id, d.data()));
  }

  async setMessageRead(id: string, read: boolean): Promise<void> {
    await updateDoc(doc(this.db, COLLECTIONS.messages, id), { read });
  }

  async deleteMessage(id: string): Promise<void> {
    await deleteDoc(doc(this.db, COLLECTIONS.messages, id));
  }
}

/**
 * Registra al usuario actual como primer administrador. Las reglas solo lo
 * permiten si `settings/admins` aún no existe.
 */
export async function claimFirstAdmin(db: Firestore, uid: string): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, ADMINS_DOC), {
    uids: [uid],
    createdAt: serverTimestamp(),
  });
}

/** true si `uid` está en la lista de administradores. */
export async function isAdminUser(db: Firestore, uid: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, COLLECTIONS.settings, ADMINS_DOC));
    return snap.exists() && (snap.data().uids as string[]).includes(uid);
  } catch (error) {
    // Las reglas niegan la lectura a quien no es admin.
    // Se compara el código y no la clase: puede haber más de una copia del SDK.
    if ((error as { code?: string }).code === "permission-denied") return false;
    throw error;
  }
}
