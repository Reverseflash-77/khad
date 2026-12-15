import { useNavigate } from 'react-router-dom';
import { Activity, ArrowUpRight, Play, Sliders, Zap } from 'lucide-react';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { useProjectStore } from '@/stores/useProjectStore';
import { Badge } from '@/components/common/Badge';
import { formatRelativeTime } from '@/utils/format';

export function SimulationsPage() {
  const history = useSimulationStore((s) => s.history);
  const physics = useSimulationStore((s) => s.physics);
  const projects = useProjectStore((s) => s.projects);
  const openProject = useProjectStore((s) => s.openProject);
  const navigate = useNavigate();

  const handleOpenAndSimulate = (projectId: string) => {
    const exists = projects.some((p) => p.id === projectId);
    if (exists) {
      openProject(projectId);
      navigate(`/workspace/${projectId}`);
    } else if (projects[0]) {
      openProject(projects[0].id);
      navigate(`/workspace/${projects[0].id}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Simulations & Telemetry Runs</h1>
            <p className="text-xs text-slate-400">
              Review physics & electrical co-simulation runs or launch a prototype into live simulation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workspace/${projects[0]?.id ?? 'default'}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
          >
            <Play className="h-3.5 w-3.5" />
            Open Live Simulator
          </button>
        </div>

        {/* Active Solver Configuration */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#111419] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
              <Sliders className="h-4 w-4" />
              Physics Solver Profile
            </div>
            <p className="font-mono-tech mt-2 text-sm font-semibold text-slate-100">
              g = {physics.gravity} m/s² · μ = {physics.friction}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              {physics.solverIterations} iterations/step · Collisions{' '}
              {physics.collisionsEnabled ? 'ON' : 'OFF'}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111419] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-300">
              <Zap className="h-4 w-4" />
              Electrical Netlist Engine
            </div>
            <p className="font-mono-tech mt-2 text-sm font-semibold text-slate-100">
              DC Rail & Stall Load Estimator
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Real-time current budget, thermal curve, and brownout guard
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#111419] p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
              <Activity className="h-4 w-4 text-cyan-400" />
              Recorded Simulation Runs
            </div>
            <p className="font-mono-tech mt-2 text-2xl font-semibold text-slate-100">
              {history.length}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Persisted in local browser storage</p>
          </div>
        </div>

        {/* History List */}
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#111419]">
          <div className="border-b border-white/[0.08] px-4 py-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Run History
            </h2>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {history.map((run) => (
              <div
                key={run.id}
                className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-100">{run.projectName}</span>
                    <Badge
                      variant={
                        run.status === 'passed'
                          ? 'green'
                          : run.status === 'warning'
                            ? 'amber'
                            : 'red'
                      }
                    >
                      {run.status}
                    </Badge>
                    <span className="text-[11px] text-slate-500">
                      {formatRelativeTime(run.startedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{run.summary}</p>
                  <div className="flex flex-wrap gap-3 font-mono-tech text-[11px] text-slate-400">
                    <span>Duration: {run.durationSec}s</span>
                    <span>Rail: {run.busVoltageV}V</span>
                    <span className="text-emerald-300">Peak: {run.peakCurrentMa} mA</span>
                    <span>Mass: {run.totalMassGrams} g</span>
                    <span>{run.componentCount} nodes</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenAndSimulate(run.projectId)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-500 hover:text-slate-950"
                >
                  Open in 3D
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
