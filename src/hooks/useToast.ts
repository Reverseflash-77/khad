import { useWorkspaceStore } from '@/stores/useWorkspaceStore';

export function useToast() {
  const pushToast = useWorkspaceStore((s) => s.pushToast);

  return {
    info: (title: string, description?: string) => pushToast({ type: 'info', title, description }),
    success: (title: string, description?: string) =>
      pushToast({ type: 'success', title, description }),
    warning: (title: string, description?: string) =>
      pushToast({ type: 'warning', title, description }),
    error: (title: string, description?: string) =>
      pushToast({ type: 'error', title, description }),
  };
}
