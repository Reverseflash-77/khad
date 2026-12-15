import {
  Box,
  Grid3x3,
  Magnet,
  Maximize2,
  Move,
  RotateCw,
  Square,
} from 'lucide-react';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useProjectStore } from '@/stores/useProjectStore';

export function ViewportToolbar() {
  const transformMode = useWorkspaceStore((s) => s.transformMode);
  const setTransformMode = useWorkspaceStore((s) => s.setTransformMode);
  const viewMode = useWorkspaceStore((s) => s.viewMode);
  const setViewMode = useWorkspaceStore((s) => s.setViewMode);
  const triggerCameraReset = useWorkspaceStore((s) => s.triggerCameraReset);

  const settings = useProjectStore((s) => s.settings);
  const updateSettings = useProjectStore((s) => s.updateSettings);

  const tools = [
    { id: 'translate' as const, label: 'Move (W)', icon: Move },
    { id: 'rotate' as const, label: 'Rotate (E)', icon: RotateCw },
    { id: 'scale' as const, label: 'Scale (R)', icon: Maximize2 },
  ];

  return (
    <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
      {/* Transform Tools */}
      <div className="glass-panel pointer-events-auto flex items-center gap-1 rounded-lg p-1 shadow-lg">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const active = transformMode === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setTransformMode(tool.id)}
              title={tool.label}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200 border border-transparent'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{tool.label.split(' ')[0]}</span>
            </button>
          );
        })}

        <div className="mx-1 h-4 w-px bg-white/10" />

        <button
          type="button"
          onClick={() => updateSettings({ gridSnap: !settings.gridSnap })}
          title="Toggle grid snapping"
          className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
            settings.gridSnap
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'text-slate-400 hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Snap</span>
        </button>

        <button
          type="button"
          onClick={() => updateSettings({ showGrid: !settings.showGrid })}
          title="Toggle grid floor"
          className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-[11px] font-medium transition-colors ${
            settings.showGrid
              ? 'bg-white/[0.08] text-slate-200'
              : 'text-slate-500 hover:bg-white/[0.06]'
          }`}
        >
          <Grid3x3 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Camera & View Mode */}
      <div className="glass-panel pointer-events-auto flex items-center gap-1 rounded-lg p-1 shadow-lg">
        <button
          type="button"
          onClick={() => setViewMode('3d')}
          className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
            viewMode === '3d'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <Box className="h-3.5 w-3.5" />
          <span>3D</span>
        </button>
        <button
          type="button"
          onClick={() => setViewMode('2d')}
          className={`flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
            viewMode === '2d'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
              : 'text-slate-400 hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <Square className="h-3.5 w-3.5" />
          <span>2D Top</span>
        </button>

        <div className="mx-1 h-4 w-px bg-white/10" />

        <button
          type="button"
          onClick={triggerCameraReset}
          className="rounded-md px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/[0.08] hover:text-cyan-300"
        >
          Reset Camera
        </button>
      </div>
    </div>
  );
}
