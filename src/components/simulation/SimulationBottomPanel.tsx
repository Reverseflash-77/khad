import { useMemo } from 'react';
import { Activity, BookmarkCheck, Cpu, Gauge, Terminal, Zap } from 'lucide-react';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useProjectStore } from '@/stores/useProjectStore';
import { getComponentDef } from '@/services/componentCatalog';
import { Badge } from '@/components/common/Badge';
import { useToast } from '@/hooks/useToast';

export function SimulationBottomPanel() {
  const bottomPanelOpen = useWorkspaceStore((s) => s.bottomPanelOpen);
  const bottomTab = useWorkspaceStore((s) => s.bottomTab);
  const setBottomTab = useWorkspaceStore((s) => s.setBottomTab);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);

  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );

  const status = useSimulationStore((s) => s.status);
  const currentCurrentMa = useSimulationStore((s) => s.currentCurrentMa);
  const currentVoltageV = useSimulationStore((s) => s.currentVoltageV);
  const currentPowerW = useSimulationStore((s) => s.currentPowerW);
  const currentTempC = useSimulationStore((s) => s.currentTempC);
  const activeServos = useSimulationStore((s) => s.activeServos);
  const totalMassGrams = useSimulationStore((s) => s.totalMassGrams);
  const physics = useSimulationStore((s) => s.physics);
  const logs = useSimulationStore((s) => s.logs);
  const saveCurrentRunToHistory = useSimulationStore((s) => s.saveCurrentRunToHistory);
  const toast = useToast();

  const centerOfMass = useMemo(() => {
    if (!activeProject || activeProject.components.length === 0) {
      return [0, 0, 0];
    }
    let totalMass = 0;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const c of activeProject.components) {
      const m = getComponentDef(c.definitionId)?.physical.massGrams ?? 10;
      totalMass += m;
      cx += c.position[0] * m;
      cy += c.position[1] * m;
      cz += c.position[2] * m;
    }
    if (totalMass === 0) return [0, 0, 0];
    return [cx / totalMass, cy / totalMass, cz / totalMass];
  }, [activeProject]);

  if (!bottomPanelOpen) return null;

  return (
    <div className="flex h-48 shrink-0 flex-col border-t border-white/[0.08] bg-[#0e1116]">
      {/* Tab Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1">
        <div className="flex items-center gap-1">
          {[
            { id: 'telemetry' as const, label: 'Telemetry & Logs', icon: Terminal },
            { id: 'netlist' as const, label: 'Electrical BOM', icon: Zap },
            { id: 'physics' as const, label: 'Physics & Kinematics', icon: Gauge },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = bottomTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBottomTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="h-3 w-3" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-tech text-[10px] text-slate-500">
            STATE: <span className="text-slate-300">{status.toUpperCase()}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              saveCurrentRunToHistory(activeProject);
              toast.success('Simulation snapshot saved', 'Recorded in Simulations history.');
            }}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-300 hover:bg-white/[0.08]"
          >
            <BookmarkCheck className="h-3 w-3 text-emerald-400" />
            Save Run
          </button>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-auto p-3">
        {bottomTab === 'telemetry' && (
          <div className="grid h-full gap-3 lg:grid-cols-12">
            {/* Live Metric Tiles */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:col-span-5">
              <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-2.5">
                <span className="text-[10px] text-slate-400">Bus Voltage</span>
                <p className="font-mono-tech mt-0.5 text-sm font-semibold text-cyan-300">
                  {currentVoltageV.toFixed(2)} V
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-2.5">
                <span className="text-[10px] text-slate-400">Total Draw</span>
                <p className="font-mono-tech mt-0.5 text-sm font-semibold text-emerald-300">
                  {currentCurrentMa} mA
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-2.5">
                <span className="text-[10px] text-slate-400">Power</span>
                <p className="font-mono-tech mt-0.5 text-sm font-semibold text-slate-100">
                  {currentPowerW.toFixed(2)} W
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-2.5">
                <span className="text-[10px] text-slate-400">Peak Temp</span>
                <p className="font-mono-tech mt-0.5 text-sm font-semibold text-amber-300">
                  {currentTempC.toFixed(1)} °C
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-2.5">
                <span className="text-[10px] text-slate-400">Actuators</span>
                <p className="font-mono-tech mt-0.5 text-sm font-semibold text-slate-100">
                  {activeServos} active
                </p>
              </div>
            </div>

            {/* Console Logs */}
            <div className="flex flex-col rounded-lg border border-white/[0.06] bg-[#0b0d10] p-2 lg:col-span-7">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
                <Activity className="h-3 w-3 text-cyan-400" />
                <span>Real-Time Solver Stream</span>
              </div>
              <div className="flex-1 space-y-1 overflow-y-auto font-mono-tech text-[11px]">
                {[...logs].reverse().map((log) => (
                  <div key={log.id} className="flex items-start gap-2">
                    <span className="shrink-0 text-slate-500">[{log.timestamp}]</span>
                    <span
                      className={`shrink-0 ${
                        log.level === 'success'
                          ? 'text-emerald-400'
                          : log.level === 'warn'
                            ? 'text-amber-400'
                            : log.level === 'error'
                              ? 'text-rose-400'
                              : 'text-cyan-400'
                      }`}
                    >
                      [{log.source}]
                    </span>
                    <span className="text-slate-300">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {bottomTab === 'netlist' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="pb-1.5 pr-3">Component</th>
                  <th className="pb-1.5 pr-3">Category</th>
                  <th className="pb-1.5 pr-3">Bus / Signal</th>
                  <th className="pb-1.5 pr-3">Voltage</th>
                  <th className="pb-1.5 pr-3">Current</th>
                  <th className="pb-1.5">Mass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] font-mono-tech text-[11px]">
                {activeProject?.components.map((c) => {
                  const def = getComponentDef(c.definitionId);
                  return (
                    <tr
                      key={c.instanceId}
                      onClick={() => selectInstance(c.instanceId)}
                      className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                    >
                      <td className="py-1.5 pr-3 font-sans font-medium text-slate-200">
                        {c.name}
                      </td>
                      <td className="py-1.5 pr-3 text-slate-400">{c.category}</td>
                      <td className="py-1.5 pr-3">
                        <Badge variant="cyan">{def?.electrical.signalType ?? 'PASSIVE'}</Badge>
                      </td>
                      <td className="py-1.5 pr-3 text-slate-300">
                        {def?.electrical.voltageNominalV ? `${def.electrical.voltageNominalV}V` : '—'}
                      </td>
                      <td className="py-1.5 pr-3 text-emerald-300">
                        {def?.electrical.currentDrawMa ? `${def.electrical.currentDrawMa} mA` : '0 mA'}
                      </td>
                      <td className="py-1.5 text-slate-400">
                        {def?.physical.massGrams ?? 0} g
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {bottomTab === 'physics' && (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-3">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                Mass & Inertia
              </div>
              <p className="font-mono-tech mt-2 text-lg font-semibold text-cyan-300">
                {totalMassGrams} g
              </p>
              <p className="mt-1 font-mono-tech text-[11px] text-slate-400">
                CoM: ({centerOfMass[0].toFixed(2)}, {centerOfMass[1].toFixed(2)},{' '}
                {centerOfMass[2].toFixed(2)})
              </p>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-3">
              <div className="text-xs font-medium text-slate-200">Environment Solver</div>
              <div className="mt-2 space-y-1 font-mono-tech text-[11px] text-slate-300">
                <p>Gravity: {physics.gravity} m/s²</p>
                <p>Friction μ: {physics.friction}</p>
                <p>Collisions: {physics.collisionsEnabled ? 'Enabled' : 'Disabled'}</p>
              </div>
            </div>

            <div className="rounded-lg border border-white/[0.06] bg-[#141820] p-3">
              <div className="text-xs font-medium text-slate-200">Backend Integration Target</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                Scene graph exports directly to FastAPI + PyBullet URDF/SDF rigid-body solver with{' '}
                <span className="font-mono-tech text-emerald-300">
                  {physics.solverIterations} iter/step
                </span>
                .
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
