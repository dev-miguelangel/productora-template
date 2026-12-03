import {
  seedMessages,
  seedProjects,
  seedSettings,
  seedViews,
} from "@/lib/demo/seed";
import type {
  Message,
  MessageInput,
  Project,
  ProjectInput,
  ProjectViews,
  SiteSettings,
  SiteSettingsInput,
} from "@/types";
import { DEMO_CHANGE_EVENT } from "./events";
import type { DataProvider } from "./types";
import { normalizeMessage, normalizeProject, normalizeSettings } from "./validation";

export const DEMO_STORAGE_KEY = "productora:demo:v1";

/** Todo el contenido del prototipo. El wizard lo usa para migrar a Firestore. */
export interface DemoState {
  projects: Project[];
  settings: SiteSettings;
  messages: Message[];
  views: ProjectViews;
}


function seedState(): DemoState {
  return structuredClone({
    projects: seedProjects,
    settings: seedSettings,
    messages: seedMessages,
    views: seedViews,
  });
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

/**
 * Prototipo sin backend: parte del seed y guarda los cambios en localStorage.
 * En el servidor (SSR) devuelve siempre el seed.
 */
export class DemoProvider implements DataProvider {
  readonly mode = "demo" as const;

  private read(): DemoState {
    if (!canUseStorage()) return seedState();
    try {
      const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
      if (!raw) return seedState();
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      const seed = seedState();
      return {
        // Datos guardados antes de la fotografía no tienen `type` ni `images`.
        projects: (parsed.projects ?? seed.projects).map((p) => ({
          ...p,
          type: p.type === "photo" ? "photo" : "video",
          images: Array.isArray(p.images) ? p.images : [],
          visible: p.visible !== false,
        })),
        settings: { ...seed.settings, ...parsed.settings },
        messages: parsed.messages ?? seed.messages,
        views: parsed.views ?? seed.views,
      };
    } catch {
      return seedState();
    }
  }

  private write(update: (state: DemoState) => void): void {
    const state = this.read();
    update(state);
    if (!canUseStorage()) return;
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new Event(DEMO_CHANGE_EVENT));
  }

  exportState(): DemoState {
    return this.read();
  }

  reset(): void {
    if (!canUseStorage()) return;
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    window.dispatchEvent(new Event(DEMO_CHANGE_EVENT));
  }

  async listProjects({ includeHidden = false } = {}): Promise<Project[]> {
    return this.read()
      .projects.filter((p) => includeHidden || p.visible)
      .toSorted((a, b) => a.order - b.order);
  }

  async getProject(id: string): Promise<Project | null> {
    return this.read().projects.find((p) => p.id === id) ?? null;
  }

  async saveProject(input: ProjectInput, id?: string): Promise<string> {
    const data = normalizeProject(input);
    const now = Date.now();
    const projectId = id ?? newId("proj");
    this.write((state) => {
      const index = state.projects.findIndex((p) => p.id === projectId);
      if (index >= 0) {
        state.projects[index] = { ...state.projects[index], ...data, updatedAt: now };
      } else {
        state.projects.push({ ...data, id: projectId, createdAt: now, updatedAt: now });
      }
    });
    return projectId;
  }

  async deleteProject(id: string): Promise<void> {
    this.write((state) => {
      state.projects = state.projects.filter((p) => p.id !== id);
      delete state.views[id];
    });
  }

  async reorderProjects(orderedIds: string[]): Promise<void> {
    const now = Date.now();
    this.write((state) => {
      for (const project of state.projects) {
        const position = orderedIds.indexOf(project.id);
        if (position >= 0 && project.order !== position) {
          project.order = position;
          project.updatedAt = now;
        }
      }
    });
  }

  async incrementViews(projectId: string): Promise<void> {
    this.write((state) => {
      state.views[projectId] = (state.views[projectId] ?? 0) + 1;
    });
  }

  async getViews(): Promise<ProjectViews> {
    return this.read().views;
  }

  async getSettings(): Promise<SiteSettings> {
    return this.read().settings;
  }

  async saveSettings(input: SiteSettingsInput): Promise<void> {
    const data = normalizeSettings(input);
    this.write((state) => {
      state.settings = { ...data, updatedAt: Date.now() };
    });
  }

  async addMessage(input: MessageInput): Promise<void> {
    const data = normalizeMessage(input);
    this.write((state) => {
      state.messages.push({ ...data, id: newId("msg"), read: false, createdAt: Date.now() });
    });
  }

  async listMessages(): Promise<Message[]> {
    return this.read().messages.toSorted((a, b) => b.createdAt - a.createdAt);
  }

  async setMessageRead(id: string, read: boolean): Promise<void> {
    this.write((state) => {
      const message = state.messages.find((m) => m.id === id);
      if (message) message.read = read;
    });
  }

  async deleteMessage(id: string): Promise<void> {
    this.write((state) => {
      state.messages = state.messages.filter((m) => m.id !== id);
    });
  }
}
