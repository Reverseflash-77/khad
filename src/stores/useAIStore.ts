import { create } from 'zustand';
import type { AIMessage } from '@/types';
import { generateMockAIHardwareResponse } from '@/services/mockAiService';
import { createId } from '@/utils/id';

const INITIAL_MESSAGES: AIMessage[] = [
  {
    id: 'ai_welcome',
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content:
      'CircuitMind AI is ready. Describe any device, robotic mechanism, or circuit topology in plain English and I will synthesize components, wiring recommendations, and simulation insights for your 3D canvas.',
  },
];

interface AIState {
  messages: AIMessage[];
  isGenerating: boolean;
  sendPrompt: (prompt: string) => Promise<void>;
  clearHistory: () => void;
}

export const useAIStore = create<AIState>((set, get) => ({
  messages: INITIAL_MESSAGES,
  isGenerating: false,

  sendPrompt: async (prompt) => {
    const trimmed = prompt.trim();
    if (!trimmed || get().isGenerating) return;

    const userMsg: AIMessage = {
      id: createId('msg'),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    set({ messages: [...get().messages, userMsg], isGenerating: true });

    try {
      const payload = await generateMockAIHardwareResponse(trimmed);
      const assistantMsg: AIMessage = {
        id: createId('msg'),
        role: 'assistant',
        content: payload.summary,
        timestamp: new Date().toISOString(),
        payload,
      };
      set({ messages: [...get().messages, assistantMsg], isGenerating: false });
    } catch {
      const errorMsg: AIMessage = {
        id: createId('msg'),
        role: 'assistant',
        content: 'Unable to synthesize hardware response right now. Please try again.',
        timestamp: new Date().toISOString(),
      };
      set({ messages: [...get().messages, errorMsg], isGenerating: false });
    }
  },

  clearHistory: () => set({ messages: INITIAL_MESSAGES }),
}));
