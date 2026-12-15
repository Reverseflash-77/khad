import type { PrototypeProject, SimulationRunRecord, WorkspaceSettings } from '@/types';

const STORAGE_KEYS = {
  PROJECTS: 'khad_projects_v1',
  ACTIVE_PROJECT_ID: 'khad_active_project_id_v1',
  RECENT_COMPONENTS: 'khad_recent_components_v1',
  SIMULATION_HISTORY: 'khad_simulation_history_v1',
  SETTINGS: 'khad_workspace_settings_v1',
} as const;

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storageService = {
  loadProjects(fallback: PrototypeProject[]): PrototypeProject[] {
    const stored = safeReadJson<PrototypeProject[] | null>(STORAGE_KEYS.PROJECTS, null);
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
      safeWriteJson(STORAGE_KEYS.PROJECTS, fallback);
      return fallback;
    }
    return stored;
  },

  saveProjects(projects: PrototypeProject[]): void {
    safeWriteJson(STORAGE_KEYS.PROJECTS, projects);
  },

  loadActiveProjectId(fallback: string): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PROJECT_ID) || fallback;
  },

  saveActiveProjectId(id: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROJECT_ID, id);
    } catch {
      // Ignore
    }
  },

  loadRecentComponentIds(fallback: string[]): string[] {
    return safeReadJson<string[]>(STORAGE_KEYS.RECENT_COMPONENTS, fallback);
  },

  saveRecentComponentIds(ids: string[]): void {
    safeWriteJson(STORAGE_KEYS.RECENT_COMPONENTS, ids.slice(0, 12));
  },

  loadSimulationHistory(fallback: SimulationRunRecord[]): SimulationRunRecord[] {
    return safeReadJson<SimulationRunRecord[]>(STORAGE_KEYS.SIMULATION_HISTORY, fallback);
  },

  saveSimulationHistory(records: SimulationRunRecord[]): void {
    safeWriteJson(STORAGE_KEYS.SIMULATION_HISTORY, records.slice(0, 50));
  },

  loadSettings(fallback: WorkspaceSettings): WorkspaceSettings {
    return safeReadJson<WorkspaceSettings>(STORAGE_KEYS.SETTINGS, fallback);
  },

  saveSettings(settings: WorkspaceSettings): void {
    safeWriteJson(STORAGE_KEYS.SETTINGS, settings);
  },

  clearAll(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    });
  },
};
