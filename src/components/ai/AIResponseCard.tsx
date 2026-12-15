import { Activity, CheckCircle2, Cpu, Lightbulb, Plus, Sparkles } from 'lucide-react';
import type { AIResponsePayload } from '@/types';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useToast } from '@/hooks/useToast';

interface AIResponseCardProps {
  payload: AIResponsePayload;
}

export function AIResponseCard({ payload }: AIResponseCardProps) {
  const addComponentToScene = useProjectStore((s) => s.addComponentToScene);
  const applySceneComponents = useProjectStore((s) => s.applySceneComponents);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const toast = useToast();

  const handleAddSingle = (definitionId: string, name: string, pos?: [number, number, number]) => {
    const created = addComponentToScene(definitionId, pos);
    if (created) {
      selectInstance(created.instanceId);
      toast.success('AI component added', `${name} placed in 3D scene.`);
    }
  };

  const handleApplyFullPrototype = () => {
    if (!payload.generatedScene || payload.generatedScene.length === 0) return;
    applySceneComponents(payload.generatedScene, 'replace');
    selectInstance(null);
    toast.success(
      'Prototype synthesized in 3D',
      `Loaded ${payload.generatedScene.length} AI-generated components.`
    );
  };

  return (
    <div className="mt-2.5 space-y-2.5">
      {/* Architecture Notes */}
      {payload.architectureNotes.length > 0 && (
        <div className="rounded-lg border border-white/[0.07] bg-[#0b0d10]/80 p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
            <Cpu className="h-3.5 w-3.5" />
            Architecture & Wiring
          </div>
          <ul className="space-y-1 text-[11px] leading-relaxed text-slate-300">
            {payload.architectureNotes.map((note, idx) => (
              <li key={idx} className="flex gap-1.5">
                <span className="text-cyan-400">•</span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Component Suggestions */}
      {payload.suggestedComponents.length > 0 && (
        <div className="rounded-lg border border-white/[0.07] bg-[#0b0d10]/80 p-2.5">
          <div className="mb-1.5 text-[11px] font-semibold text-slate-200">
            Suggested Components
          </div>
          <div className="space-y-1.5">
            {payload.suggestedComponents.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 rounded-md border border-white/[0.05] bg-[#141820] px-2 py-1.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-slate-100">
                    {item.quantity}x {item.name}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">{item.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddSingle(item.definitionId, item.name, item.presetPosition)}
                  className="inline-flex shrink-0 items-center gap-0.5 rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300 hover:bg-cyan-500 hover:text-slate-950"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Design Recommendations */}
      {payload.designRecommendations.length > 0 && (
        <div className="rounded-lg border border-white/[0.07] bg-[#0b0d10]/80 p-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
            <Lightbulb className="h-3.5 w-3.5" />
            Design Recommendations
          </div>
          <ul className="space-y-1 text-[11px] leading-relaxed text-slate-300">
            {payload.designRecommendations.map((rec, idx) => (
              <li key={idx} className="flex gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Simulation Insights */}
      {payload.simulationInsights.length > 0 && (
        <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/[0.06] p-2.5">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            Simulation Insights
          </div>
          <ul className="space-y-1 font-mono-tech text-[10px] leading-relaxed text-slate-300">
            {payload.simulationInsights.map((ins, idx) => (
              <li key={idx}>› {ins}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Apply Full Scene CTA */}
      {payload.generatedScene && payload.generatedScene.length > 0 && (
        <button
          type="button"
          onClick={handleApplyFullPrototype}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load Full Prototype into 3D Scene ({payload.generatedScene.length} parts)
        </button>
      )}
    </div>
  );
}
