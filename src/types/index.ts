export * from './hardware';
export * from './project';
export * from './simulation';
export * from './ai';

export type TransformMode = 'translate' | 'rotate' | 'scale';
export type ViewMode = '3d' | '2d';

export interface ToastItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface WorkspaceSettings {
  units: 'mm' | 'cm' | 'm';
  gridSnap: boolean;
  snapStep: number;
  showGrid: boolean;
  showAxes: boolean;
  highQualityShadows: boolean;
  autoSaveLocal: boolean;
}
