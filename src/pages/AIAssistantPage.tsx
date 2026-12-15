import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Cpu } from 'lucide-react';
import { AIAssistantPanel } from '@/components/ai/AIAssistantPanel';
import { useProjectStore } from '@/stores/useProjectStore';

export function AIAssistantPage() {
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col bg-[#0b0d10]">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#101318] px-6 py-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-4 w-4 text-cyan-400" />
          <div>
            <h1 className="text-sm font-semibold text-slate-100">
              CircuitMind AI Hardware Architect
            </h1>
            <p className="text-[11px] text-slate-400">
              Active target project:{' '}
              <span className="text-cyan-300">{activeProject?.name ?? 'None'}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/workspace/${activeProject?.id ?? 'default'}`)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
        >
          Open 3D Workspace
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 border-x border-white/[0.08]">
        <AIAssistantPanel embeddedFullWidth />
      </div>
    </div>
  );
}
