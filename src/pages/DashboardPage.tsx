import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Boxes,
  Cpu,
  FolderKanban,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useProjectStore } from '@/stores/useProjectStore';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { getComponentDef } from '@/services/componentCatalog';
import { QUICK_START_TEMPLATES } from '@/services/templates';
import { StatCard } from '@/components/dashboard/StatCard';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { Badge } from '@/components/common/Badge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useToast } from '@/hooks/useToast';
import type { PrototypeProject } from '@/types';

export function DashboardPage() {
  const projects = useProjectStore((s) => s.projects);
  const recentComponentIds = useProjectStore((s) => s.recentComponentIds);
  const openProject = useProjectStore((s) => s.openProject);
  const renameProject = useProjectStore((s) => s.renameProject);
  const duplicateProject = useProjectStore((s) => s.duplicateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const createFromTemplate = useProjectStore((s) => s.createFromTemplate);
  const addComponentToScene = useProjectStore((s) => s.addComponentToScene);

  const simulationHistory = useSimulationStore((s) => s.history);
  const setNewProjectModalOpen = useWorkspaceStore((s) => s.setNewProjectModalOpen);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);

  const navigate = useNavigate();
  const toast = useToast();
  const [deleteTarget, setDeleteTarget] = useState<PrototypeProject | null>(null);

  const totalSimulations =
    projects.reduce((acc, p) => acc + p.simulationCount, 0) + simulationHistory.length;
  const totalComponents = projects.reduce((acc, p) => acc + p.components.length, 0);

  const handleOpenProject = (projectId: string) => {
    openProject(projectId);
    selectInstance(null);
    navigate(`/workspace/${projectId}`);
  };

  const handleUseTemplate = (templateId: string) => {
    const tpl = QUICK_START_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const created = createFromTemplate(tpl);
    selectInstance(null);
    toast.success('Template initialized', `"${created.name}" opened in 3D Workspace.`);
    navigate(`/workspace/${created.id}`);
  };

  const handleQuickAddComponent = (definitionId: string, name: string) => {
    const created = addComponentToScene(definitionId);
    if (created) {
      selectInstance(created.instanceId);
      toast.success('Component inserted', `${name} added to your active prototype.`);
      navigate(`/workspace/${projects[0]?.id ?? 'default'}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Welcome Hero Banner */}
        <section className="engineering-grid-bg relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111419] p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                Khad Virtual Hardware Lab · CircuitMind AI
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-100">
                Design, simulate, and validate hardware before fabrication.
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-400">
                Describe machines or electronics in natural language, assemble modular 3D components,
                and run live electrical & kinematic telemetry in one unified engineering workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/ai')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/[0.08]"
              >
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Prompt CircuitMind AI
              </button>
              <button
                type="button"
                onClick={() => setNewProjectModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
              >
                <Plus className="h-4 w-4" />
                Create New Prototype
              </button>
            </div>
          </div>
        </section>

        {/* Key Metrics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Prototypes"
            value={projects.length}
            sublabel="Saved locally in workspace"
            icon={FolderKanban}
            accent="cyan"
          />
          <StatCard
            label="Completed Simulations"
            value={totalSimulations}
            sublabel="Physics + Electrical runs"
            icon={Activity}
            accent="green"
          />
          <StatCard
            label="Active Scene Nodes"
            value={totalComponents}
            sublabel="Across all hardware projects"
            icon={Boxes}
            accent="cyan"
          />
          <StatCard
            label="Solver Readiness"
            value="99.4%"
            sublabel="PyBullet & Netlist schema"
            icon={Zap}
            accent="amber"
          />
        </section>

        {/* Recent Projects */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Recent Projects</h2>
              <p className="text-xs text-slate-400">
                Resume hardware assemblies or inspect simulation telemetry.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              View all projects
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.slice(0, 3).map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={handleOpenProject}
                onRename={renameProject}
                onDuplicate={(id) => {
                  const copy = duplicateProject(id);
                  if (copy) toast.success('Project duplicated', copy.name);
                }}
                onDelete={(p) => setDeleteTarget(p)}
              />
            ))}
          </div>
        </section>

        {/* Quick-Start Templates & Recently Used Components */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">Quick-Start Templates</h2>
              <p className="text-xs text-slate-400">
                Launch pre-wired 3D prototypes ready for immediate simulation.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {QUICK_START_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleUseTemplate(tpl.id)}
                  className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111419] p-4 text-left transition-all hover:border-cyan-500/40 hover:bg-[#151a22]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-100 group-hover:text-cyan-300">
                        <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                        {tpl.name}
                      </span>
                      <Badge variant="cyan">{tpl.difficulty}</Badge>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                      {tpl.description}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px] text-slate-400">
                    <span>{tpl.components.length} components</span>
                    <span className="font-mono-tech text-emerald-300">
                      {tpl.estimatedPowerW}W nominal
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-100">Recently Used Components</h2>
                <p className="text-xs text-slate-400">One-click insert into active workspace.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/components')}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                Catalog
              </button>
            </div>

            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#111419] p-3">
              {recentComponentIds.slice(0, 6).map((id) => {
                const def = getComponentDef(id);
                if (!def) return null;
                return (
                  <div
                    key={def.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#161b22]/70 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-100">{def.name}</p>
                      <p className="font-mono-tech text-[10px] text-slate-400">
                        {def.category} · {def.physical.massGrams}g
                        {def.electrical.voltageNominalV ? ` · ${def.electrical.voltageNominalV}V` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickAddComponent(def.id, def.shortName)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[10px] font-semibold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950"
                    >
                      <Plus className="h-3 w-3" />
                      Insert
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProject(deleteTarget.id);
            toast.info('Project deleted', `"${deleteTarget.name}" removed from local storage.`);
          }
        }}
        title="Delete Prototype Project"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name ?? ''}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
      />
    </div>
  );
}
