import { create } from 'zustand';
import type {
  PrototypeProject,
  QuickStartTemplate,
  SceneComponentInstance,
  WorkspaceSettings,
} from '@/types';
import { getComponentDef, instantiateComponent } from '@/services/componentCatalog';
import { storageService } from '@/services/storageService';
import { createInitialProjects } from '@/services/templates';
import { createId } from '@/utils/id';

const DEFAULT_SETTINGS: WorkspaceSettings = {
  units: 'mm',
  gridSnap: true,
  snapStep: 0.1,
  showGrid: true,
  showAxes: true,
  highQualityShadows: true,
  autoSaveLocal: true,
};

const INITIAL_RECENT_COMPONENTS = [
  'motor-mg996r-servo',
  'mcu-esp32-s3',
  'sensor-hcsr04',
  'elec-pca9685',
  'led-cyan-5mm',
  'bat-lipo-2s',
];

const initialProjects = storageService.loadProjects(createInitialProjects());
const initialActiveId = storageService.loadActiveProjectId(initialProjects[0]?.id ?? '');

interface CreateProjectInput {
  name: string;
  description?: string;
  category?: string;
  components?: SceneComponentInstance[];
  tags?: string[];
}

interface ProjectState {
  projects: PrototypeProject[];
  activeProjectId: string;
  recentComponentIds: string[];
  settings: WorkspaceSettings;

  getActiveProject: () => PrototypeProject | undefined;
  createProject: (input: CreateProjectInput) => PrototypeProject;
  createFromTemplate: (template: QuickStartTemplate) => PrototypeProject;
  openProject: (projectId: string) => void;
  renameProject: (projectId: string, name: string) => void;
  updateProjectMeta: (projectId: string, patch: Partial<PrototypeProject>) => void;
  deleteProject: (projectId: string) => void;
  duplicateProject: (projectId: string) => PrototypeProject | undefined;
  saveActivePrototype: () => void;

  addComponentToScene: (
    definitionId: string,
    position?: [number, number, number],
    rotation?: [number, number, number],
    customName?: string
  ) => SceneComponentInstance | undefined;
  applySceneComponents: (components: SceneComponentInstance[], mode: 'replace' | 'append') => void;
  updateSceneComponent: (instanceId: string, patch: Partial<SceneComponentInstance>) => void;
  removeSceneComponent: (instanceId: string) => void;
  duplicateSceneComponent: (instanceId: string) => SceneComponentInstance | undefined;
  incrementSimulationCount: (projectId: string) => void;

  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetAllData: () => void;
}

function persistProjects(projects: PrototypeProject[], autoSave: boolean) {
  if (autoSave) {
    storageService.saveProjects(projects);
  }
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: initialProjects,
  activeProjectId:
    initialProjects.some((p) => p.id === initialActiveId)
      ? initialActiveId
      : (initialProjects[0]?.id ?? ''),
  recentComponentIds: storageService.loadRecentComponentIds(INITIAL_RECENT_COMPONENTS),
  settings: storageService.loadSettings(DEFAULT_SETTINGS),

  getActiveProject: () => {
    const { projects, activeProjectId } = get();
    return projects.find((p) => p.id === activeProjectId) ?? projects[0];
  },

  createProject: (input) => {
    const now = new Date().toISOString();
    const baseplate = getComponentDef('struct-baseplate');
    const defaultComponents =
      input.components ?? (baseplate ? [instantiateComponent(baseplate, [0, 0.07, 0])] : []);

    const newProject: PrototypeProject = {
      id: createId('proj'),
      name: input.name.trim() || 'Untitled Hardware Prototype',
      description:
        input.description?.trim() || 'Custom virtual hardware assembly created in Khad.',
      category: input.category || 'Custom Prototype',
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      components: defaultComponents,
      simulationCount: 0,
      tags: input.tags ?? ['Custom'],
    };

    const nextProjects = [newProject, ...get().projects];
    set({ projects: nextProjects, activeProjectId: newProject.id });
    storageService.saveProjects(nextProjects);
    storageService.saveActiveProjectId(newProject.id);
    return newProject;
  },

  createFromTemplate: (template) => {
    const clonedComponents = template.components.map((c) => ({
      ...c,
      instanceId: createId('comp'),
      position: [...c.position] as [number, number, number],
      rotation: [...c.rotation] as [number, number, number],
      scale: [...c.scale] as [number, number, number],
      properties: { ...c.properties },
    }));

    return get().createProject({
      name: template.name,
      description: template.description,
      category: template.category,
      components: clonedComponents,
      tags: [...template.tags],
    });
  },

  openProject: (projectId) => {
    set({ activeProjectId: projectId });
    storageService.saveActiveProjectId(projectId);
  },

  renameProject: (projectId, name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const nextProjects = get().projects.map((p) =>
      p.id === projectId ? { ...p, name: trimmed, updatedAt: new Date().toISOString() } : p
    );
    set({ projects: nextProjects });
    storageService.saveProjects(nextProjects);
  },

  updateProjectMeta: (projectId, patch) => {
    const nextProjects = get().projects.map((p) =>
      p.id === projectId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
    );
    set({ projects: nextProjects });
    storageService.saveProjects(nextProjects);
  },

  deleteProject: (projectId) => {
    const remaining = get().projects.filter((p) => p.id !== projectId);
    let nextActive = get().activeProjectId;
    if (nextActive === projectId) {
      nextActive = remaining[0]?.id ?? '';
      storageService.saveActiveProjectId(nextActive);
    }
    set({ projects: remaining, activeProjectId: nextActive });
    storageService.saveProjects(remaining);
  },

  duplicateProject: (projectId) => {
    const source = get().projects.find((p) => p.id === projectId);
    if (!source) return undefined;
    const clonedComponents = source.components.map((c) => ({
      ...c,
      instanceId: createId('comp'),
      position: [...c.position] as [number, number, number],
      rotation: [...c.rotation] as [number, number, number],
      scale: [...c.scale] as [number, number, number],
      properties: { ...c.properties },
    }));
    return get().createProject({
      name: `${source.name} (Copy)`,
      description: source.description,
      category: source.category,
      components: clonedComponents,
      tags: [...source.tags],
    });
  },

  saveActivePrototype: () => {
    const { projects, activeProjectId } = get();
    const nextProjects = projects.map((p) =>
      p.id === activeProjectId ? { ...p, updatedAt: new Date().toISOString() } : p
    );
    set({ projects: nextProjects });
    storageService.saveProjects(nextProjects);
    storageService.saveActiveProjectId(activeProjectId);
  },

  addComponentToScene: (definitionId, position, rotation, customName) => {
    const def = getComponentDef(definitionId);
    const active = get().getActiveProject();
    if (!def || !active) return undefined;

    // Slight radial offset when stacking newly added parts so they don't overlap invisibly
    const count = active.components.length;
    const fallbackPos: [number, number, number] = [
      ((count % 4) - 1.5) * 0.45,
      def.geometry === 'baseplate' ? 0.07 : 0.35,
      (Math.floor(count / 4) % 3) * 0.45 - 0.3,
    ];

    const instance = instantiateComponent(
      def,
      position ?? fallbackPos,
      rotation ?? [0, 0, 0],
      customName
    );

    const nextProjects = get().projects.map((p) =>
      p.id === active.id
        ? {
            ...p,
            components: [...p.components, instance],
            updatedAt: new Date().toISOString(),
          }
        : p
    );

    const nextRecent = [
      definitionId,
      ...get().recentComponentIds.filter((id) => id !== definitionId),
    ].slice(0, 10);

    set({ projects: nextProjects, recentComponentIds: nextRecent });
    persistProjects(nextProjects, get().settings.autoSaveLocal);
    storageService.saveRecentComponentIds(nextRecent);
    return instance;
  },

  applySceneComponents: (components, mode) => {
    const active = get().getActiveProject();
    if (!active) return;

    const cloned = components.map((c) => ({
      ...c,
      instanceId: createId('comp'),
      position: [...c.position] as [number, number, number],
      rotation: [...c.rotation] as [number, number, number],
      scale: [...c.scale] as [number, number, number],
      properties: { ...c.properties },
    }));

    const nextProjects = get().projects.map((p) =>
      p.id === active.id
        ? {
            ...p,
            components: mode === 'replace' ? cloned : [...p.components, ...cloned],
            updatedAt: new Date().toISOString(),
          }
        : p
    );

    set({ projects: nextProjects });
    persistProjects(nextProjects, get().settings.autoSaveLocal);
  },

  updateSceneComponent: (instanceId, patch) => {
    const active = get().getActiveProject();
    if (!active) return;

    const nextProjects = get().projects.map((p) =>
      p.id === active.id
        ? {
            ...p,
            components: p.components.map((c) =>
              c.instanceId === instanceId
                ? {
                    ...c,
                    ...patch,
                    properties: patch.properties
                      ? { ...c.properties, ...patch.properties }
                      : c.properties,
                  }
                : c
            ),
            updatedAt: new Date().toISOString(),
          }
        : p
    );

    set({ projects: nextProjects });
    persistProjects(nextProjects, get().settings.autoSaveLocal);
  },

  removeSceneComponent: (instanceId) => {
    const active = get().getActiveProject();
    if (!active) return;

    const nextProjects = get().projects.map((p) =>
      p.id === active.id
        ? {
            ...p,
            components: p.components.filter((c) => c.instanceId !== instanceId),
            updatedAt: new Date().toISOString(),
          }
        : p
    );

    set({ projects: nextProjects });
    persistProjects(nextProjects, get().settings.autoSaveLocal);
  },

  duplicateSceneComponent: (instanceId) => {
    const active = get().getActiveProject();
    if (!active) return undefined;
    const target = active.components.find((c) => c.instanceId === instanceId);
    if (!target) return undefined;

    const clone: SceneComponentInstance = {
      ...target,
      instanceId: createId('comp'),
      name: `${target.name} Copy`,
      position: [target.position[0] + 0.35, target.position[1], target.position[2] + 0.35],
      rotation: [...target.rotation],
      scale: [...target.scale],
      properties: { ...target.properties },
    };

    const nextProjects = get().projects.map((p) =>
      p.id === active.id
        ? {
            ...p,
            components: [...p.components, clone],
            updatedAt: new Date().toISOString(),
          }
        : p
    );

    set({ projects: nextProjects });
    persistProjects(nextProjects, get().settings.autoSaveLocal);
    return clone;
  },

  incrementSimulationCount: (projectId) => {
    const now = new Date().toISOString();
    const nextProjects = get().projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            simulationCount: p.simulationCount + 1,
            lastSimulatedAt: now,
            status: 'verified' as const,
            updatedAt: now,
          }
        : p
    );
    set({ projects: nextProjects });
    storageService.saveProjects(nextProjects);
  },

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    set({ settings: next });
    storageService.saveSettings(next);
  },

  resetAllData: () => {
    storageService.clearAll();
    const freshProjects = createInitialProjects();
    storageService.saveProjects(freshProjects);
    storageService.saveActiveProjectId(freshProjects[0].id);
    storageService.saveRecentComponentIds(INITIAL_RECENT_COMPONENTS);
    storageService.saveSettings(DEFAULT_SETTINGS);
    set({
      projects: freshProjects,
      activeProjectId: freshProjects[0].id,
      recentComponentIds: INITIAL_RECENT_COMPONENTS,
      settings: DEFAULT_SETTINGS,
    });
  },
}));
