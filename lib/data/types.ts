import type { AppMode } from "@/lib/mode";
import type {
  Message,
  MessageInput,
  Project,
  ProjectInput,
  ProjectViews,
  SiteSettings,
  SiteSettingsInput,
} from "@/types";

/**
 * Acceso a datos independiente del backend. La UI solo habla con esta
 * interfaz; `DemoProvider` (localStorage) y `FirebaseProvider` (Firestore)
 * la implementan.
 */
export interface DataProvider {
  readonly mode: AppMode;

  // Proyectos
  /**
   * Trabajos en orden. Por defecto solo los visibles (lo que ve el público);
   * el panel pide también los ocultos con `includeHidden`.
   */
  listProjects(options?: { includeHidden?: boolean }): Promise<Project[]>;
  getProject(id: string): Promise<Project | null>;
  /** Crea (sin id) o actualiza (con id). Devuelve el id. */
  saveProject(input: ProjectInput, id?: string): Promise<string>;
  deleteProject(id: string): Promise<void>;
  /** Asigna `order` según la posición en el arreglo. */
  reorderProjects(orderedIds: string[]): Promise<void>;

  // Estadísticas
  incrementViews(projectId: string): Promise<void>;
  getViews(): Promise<ProjectViews>;

  // Configuración del sitio
  getSettings(): Promise<SiteSettings>;
  saveSettings(input: SiteSettingsInput): Promise<void>;

  // Mensajes de contacto
  addMessage(input: MessageInput): Promise<void>;
  listMessages(): Promise<Message[]>;
  setMessageRead(id: string, read: boolean): Promise<void>;
  deleteMessage(id: string): Promise<void>;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}
