import { Copy, Trash2, X } from 'lucide-react';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { getComponentDef } from '@/services/componentCatalog';
import { Badge } from '@/components/common/Badge';
import { useToast } from '@/hooks/useToast';

export function InspectorOverlay() {
  const selectedInstanceId = useWorkspaceStore((s) => s.selectedInstanceId);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const updateSceneComponent = useProjectStore((s) => s.updateSceneComponent);
  const removeSceneComponent = useProjectStore((s) => s.removeSceneComponent);
  const duplicateSceneComponent = useProjectStore((s) => s.duplicateSceneComponent);
  const toast = useToast();

  if (!selectedInstanceId || !activeProject) return null;

  const comp = activeProject.components.find((c) => c.instanceId === selectedInstanceId);
  if (!comp) return null;

  const def = getComponentDef(comp.definitionId);

  const handleAxisChange = (
    field: 'position' | 'rotation' | 'scale',
    index: 0 | 1 | 2,
    raw: string
  ) => {
    const val = Number.parseFloat(raw);
    if (Number.isNaN(val)) return;
    const next = [...comp[field]] as [number, number, number];
    next[index] = val;
    updateSceneComponent(comp.instanceId, { [field]: next });
  };

  return (
    <div className="glass-panel absolute bottom-3 left-3 z-10 w-72 rounded-xl border border-white/10 p-3.5 shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <input
            type="text"
            value={comp.name}
            onChange={(e) => updateSceneComponent(comp.instanceId, { name: e.target.value })}
            className="w-full rounded bg-transparent px-1 py-0.5 text-xs font-semibold text-slate-100 outline-none focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-500/40"
          />
          <div className="mt-1 flex items-center gap-1.5 px-1">
            <Badge variant="cyan">{comp.category}</Badge>
            {def?.physical.massGrams !== undefined && (
              <span className="font-mono-tech text-[10px] text-slate-400">
                {def.physical.massGrams}g
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => selectInstance(null)}
          className="rounded p-1 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
          title="Deselect"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Position */}
      <div className="mt-3 space-y-2">
        <div>
          <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Position (X / Y / Z)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
              <label key={axis} className="flex items-center rounded border border-white/10 bg-[#0b0d10] px-1.5 py-1">
                <span className="mr-1 text-[10px] font-semibold text-cyan-400">{axis}</span>
                <input
                  type="number"
                  step="0.1"
                  value={Number(comp.position[idx as 0 | 1 | 2].toFixed(2))}
                  onChange={(e) =>
                    handleAxisChange('position', idx as 0 | 1 | 2, e.target.value)
                  }
                  className="font-mono-tech w-full bg-transparent text-[11px] text-slate-200 outline-none"
                />
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
            Rotation (rad)
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(['RX', 'RY', 'RZ'] as const).map((axis, idx) => (
              <label key={axis} className="flex items-center rounded border border-white/10 bg-[#0b0d10] px-1.5 py-1">
                <span className="mr-1 text-[10px] font-semibold text-emerald-400">{axis}</span>
                <input
                  type="number"
                  step="0.15"
                  value={Number(comp.rotation[idx as 0 | 1 | 2].toFixed(2))}
                  onChange={(e) =>
                    handleAxisChange('rotation', idx as 0 | 1 | 2, e.target.value)
                  }
                  className="font-mono-tech w-full bg-transparent text-[11px] text-slate-200 outline-none"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Electrical Summary */}
      {def && (def.electrical.voltageNominalV || def.electrical.currentDrawMa || def.electrical.resistanceOhm) && (
        <div className="mt-3 flex flex-wrap gap-2 rounded-lg border border-white/[0.06] bg-[#0b0d10]/70 px-2.5 py-1.5 font-mono-tech text-[10px] text-slate-300">
          {def.electrical.voltageNominalV !== undefined && (
            <span>V: {def.electrical.voltageNominalV}V</span>
          )}
          {def.electrical.currentDrawMa !== undefined && def.electrical.currentDrawMa > 0 && (
            <span>I: {def.electrical.currentDrawMa}mA</span>
          )}
          {def.electrical.resistanceOhm !== undefined && (
            <span>R: {def.electrical.resistanceOhm}Ω</span>
          )}
          {def.electrical.signalType && (
            <span className="text-cyan-300">{def.electrical.signalType}</span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-white/[0.08] pt-2.5">
        <button
          type="button"
          onClick={() => {
            const copy = duplicateSceneComponent(comp.instanceId);
            if (copy) {
              selectInstance(copy.instanceId);
              toast.info('Component duplicated', copy.name);
            }
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
        >
          <Copy className="h-3 w-3" />
          Duplicate
        </button>
        <button
          type="button"
          onClick={() => {
            removeSceneComponent(comp.instanceId);
            selectInstance(null);
            toast.info('Removed component', comp.name);
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 py-1.5 text-[11px] font-medium text-rose-300 transition-colors hover:bg-rose-500/20"
        >
          <Trash2 className="h-3 w-3" />
          Remove
        </button>
      </div>
    </div>
  );
}
