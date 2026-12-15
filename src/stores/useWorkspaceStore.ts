import { create } from 'zustand';
import type { ToastItem, TransformMode, ViewMode } from '@/types';
import { createId } from '@/utils/id';

export type BottomTab = 'telemetry' | 'netlist' | 'physics';

interface WorkspaceUIState {
  selectedInstanceId: string | null;
  transformMode: TransformMode;
  viewMode: ViewMode;
  cameraResetTick: number;
  isTransforming: boolean;

  sidebarCollapsed: boolean;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  bottomPanelOpen: boolean;
  bottomTab: BottomTab;

  newProjectModalOpen: boolean;
  toasts: ToastItem[];

  selectInstance: (instanceId: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setViewMode: (mode: ViewMode) => void;
  triggerCameraReset: () => void;
  setIsTransforming: (active: boolean) => void;

  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  toggleBottomPanel: () => void;
  setBottomTab: (tab: BottomTab) => void;

  setNewProjectModalOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useWorkspaceStore = create<WorkspaceUIState>((set, get) => ({
  selectedInstanceId: null,
  transformMode: 'translate',
  viewMode: '3d',
  cameraResetTick: 0,
  isTransforming: false,

  sidebarCollapsed: false,
  leftPanelOpen: true,
  rightPanelOpen: true,
  bottomPanelOpen: true,
  bottomTab: 'telemetry',

  newProjectModalOpen: false,
  toasts: [],

  selectInstance: (instanceId) => set({ selectedInstanceId: instanceId }),
  setTransformMode: (transformMode) => set({ transformMode }),
  setViewMode: (viewMode) => set({ viewMode }),
  triggerCameraReset: () => set((s) => ({ cameraResetTick: s.cameraResetTick + 1 })),
  setIsTransforming: (isTransforming) => set({ isTransforming }),

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleLeftPanel: () => set((s) => ({ leftPanelOpen: !s.leftPanelOpen })),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
  toggleBottomPanel: () => set((s) => ({ bottomPanelOpen: !s.bottomPanelOpen })),
  setBottomTab: (bottomTab) => set({ bottomTab, bottomPanelOpen: true }),

  setNewProjectModalOpen: (newProjectModalOpen) => set({ newProjectModalOpen }),

  pushToast: (toast) => {
    const id = createId('toast');
    set({ toasts: [...get().toasts, { ...toast, id }] });
    setTimeout(() => {
      get().dismissToast(id);
    }, 3600);
  },

  dismissToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },
}));
