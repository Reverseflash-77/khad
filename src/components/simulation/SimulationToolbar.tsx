import { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Zap,
} from 'lucide-react';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import type { SimulationSpeed } from '@/types';
import { Modal } from '@/components/common/Modal';
import { Badge } from '@/components/common/Badge';
import { useToast } from '@/hooks/useToast';

const SPEEDS: SimulationSpeed[] = [0.25, 0.5, 1, 2, 4];

export function SimulationToolbar() {
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const incrementSimulationCount = useProjectStore((s) => s.incrementSimulationCount);

  const status = useSimulationStore((s) => s.status);
  const electricalStatus = useSimulationStore((s) => s.electricalStatus);
  const speed = useSimulationStore((s) => s.speed);
  const elapsedSec = useSimulationStore((s) => s.elapsedSec);
  const physics = useSimulationStore((s) => s.physics);
  const currentCurrentMa = useSimulationStore((s) => s.currentCurrentMa);
  const currentVoltageV = useSimulationStore((s) => s.currentVoltageV);

  const play = useSimulationStore((s) => s.play);
  const pause = useSimulationStore((s) => s.pause);
  const reset = useSimulationStore((s) => s.reset);
  const setSpeed = useSimulationStore((s) => s.setSpeed);
  const updatePhysics = useSimulationStore((s) => s.updatePhysics);
  const saveCurrentRunToHistory = useSimulationStore((s) => s.saveCurrentRunToHistory);

  const bottomPanelOpen = useWorkspaceStore((s) => s.bottomPanelOpen);
  const toggleBottomPanel = useWorkspaceStore((s) => s.toggleBottomPanel);
  const toast = useToast();

  const [physicsModalOpen, setPhysicsModalOpen] = useState(false);

  const handlePlay = () => {
    if (status === 'idle' && activeProject) {
      incrementSimulationCount(activeProject.id);
    }
    play(activeProject);
  };

  const handleReset = () => {
    if (elapsedSec > 0.5 && activeProject) {
      saveCurrentRunToHistory(activeProject);
    }
    reset(activeProject);
  };

  const electricalBadgeVariant =
    electricalStatus === 'nominal'
      ? 'green'
      : electricalStatus === 'warning'
        ? 'amber'
        : electricalStatus === 'overcurrent'
          ? 'red'
          : 'neutral';

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#101318] px-3 py-1.5">
        {/* Transport Controls */}
        <div className="flex items-center gap-1.5">
          {status === 'running' ? (
            <button
              type="button"
              onClick={pause}
              className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/25"
            >
              <Pause className="h-3.5 w-3.5" />
              Pause
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/25"
            >
              <Play className="h-3.5 w-3.5" />
              {status === 'paused' ? 'Resume' : 'Play Sim'}
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
            title="Reset simulation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <div className="mx-1 h-4 w-px bg-white/10" />

          {/* Simulation Speed */}
          <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#0b0d10] px-1.5 py-0.5">
            <span className="px-1 text-[10px] font-medium text-slate-500">SPD</span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded px-1.5 py-0.5 font-mono-tech text-[10px] transition-colors ${
                  speed === s
                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPhysicsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
          >
            <Sliders className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden md:inline">Physics</span>
          </button>
        </div>

        {/* Status Indicators & Panel Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 font-mono-tech text-[11px] text-slate-400 lg:flex">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            <span>t = {elapsedSec.toFixed(2)}s</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden text-[11px] text-slate-400 sm:inline">Electrical:</span>
            <Badge variant={electricalBadgeVariant}>
              {electricalStatus.toUpperCase()} · {currentVoltageV}V / {currentCurrentMa}mA
            </Badge>
          </div>

          <button
            type="button"
            onClick={toggleBottomPanel}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
            title={bottomPanelOpen ? 'Collapse simulation panel' : 'Expand simulation panel'}
          >
            <span>Telemetry</span>
            {bottomPanelOpen ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Physics Settings Modal */}
      <Modal
        open={physicsModalOpen}
        onClose={() => setPhysicsModalOpen(false)}
        title="Physics & Solver Settings"
        subtitle="Configure rigid-body dynamics parameters (PyBullet-compatible schema)."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">Gravity (Y-Axis)</span>
              <span className="font-mono-tech text-cyan-300">{physics.gravity} m/s²</span>
            </div>
            <input
              type="range"
              min="-20"
              max="0"
              step="0.01"
              value={physics.gravity}
              onChange={(e) => updatePhysics({ gravity: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">Surface Friction Coefficient (μ)</span>
              <span className="font-mono-tech text-cyan-300">{physics.friction}</span>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.5"
              step="0.05"
              value={physics.friction}
              onChange={(e) => updatePhysics({ friction: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">Solver Iterations / Step</span>
              <span className="font-mono-tech text-cyan-300">{physics.solverIterations}</span>
            </div>
            <input
              type="range"
              min="20"
              max="240"
              step="10"
              value={physics.solverIterations}
              onChange={(e) => updatePhysics({ solverIterations: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>

          <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b0d10] px-3 py-2.5 text-xs text-slate-200">
            <span>Enable Rigid-Body Collision Solver</span>
            <input
              type="checkbox"
              checked={physics.collisionsEnabled}
              onChange={(e) => updatePhysics({ collisionsEnabled: e.target.checked })}
              className="h-4 w-4 accent-cyan-400"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                updatePhysics({
                  gravity: -9.81,
                  friction: 0.65,
                  airDamping: 0.04,
                  collisionsEnabled: true,
                  solverIterations: 60,
                });
                toast.info('Physics defaults restored', 'Earth gravity (-9.81 m/s²) active.');
              }}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300 hover:bg-white/[0.08]"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={() => setPhysicsModalOpen(false)}
              className="rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Apply Settings
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
