import type { SceneComponentInstance } from './hardware';

export type ProjectStatus = 'draft' | 'simulating' | 'verified';

export interface PrototypeProject {
  id: string;
  name: string;
  description: string;
  category: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  components: SceneComponentInstance[];
  simulationCount: number;
  lastSimulatedAt?: string;
  tags: string[];
}

export interface QuickStartTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedPowerW: number;
  components: SceneComponentInstance[];
  tags: string[];
}
