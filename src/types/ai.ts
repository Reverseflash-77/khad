import type { SceneComponentInstance } from './hardware';

export interface AIComponentSuggestion {
  definitionId: string;
  name: string;
  quantity: number;
  reason: string;
  presetPosition?: [number, number, number];
  presetRotation?: [number, number, number];
}

export interface AIResponsePayload {
  summary: string;
  architectureNotes: string[];
  designRecommendations: string[];
  suggestedComponents: AIComponentSuggestion[];
  simulationInsights: string[];
  generatedScene?: SceneComponentInstance[];
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  payload?: AIResponsePayload;
}
