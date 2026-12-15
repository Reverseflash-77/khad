import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, Plus, Search } from 'lucide-react';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { ProjectCard } from '@/components/dashboard/ProjectCard';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useToast } from '@/hooks/useToast';
import type { PrototypeProject } from '@/types';

export function ProjectsPage() {
  const projects = useProjectStore((s) => s.projects);
  const openProject = useProjectStore((s) => s.openProject);
  const renameProject = useProjectStore((s) => s.renameProject);
  const duplicateProject = useProjectStore((s) => s.duplicateProject);
  const deleteProject = useProjectStore((s) => s.deleteProject);

  const setNewProjectModalOpen = useWorkspaceStore((s) => s.setNewProjectModalOpen);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);

  const navigate = useNavigate();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'simulating' | 'verified'>('all');
  const [deleteTarget, setDeleteTarget] = useState<PrototypeProject | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, statusFilter]);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-lg font-semibold text-slate-100">My Projects</h1>
            <p className="text-xs text-slate-400">
              Manage, rename, duplicate, and open saved hardware prototypes stored locally.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewProjectModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
          >
            <Plus className="h-4 w-4" />
            New Prototype
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111419] p-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter projects by name, domain, or tag..."
              className="w-full rounded-lg border border-white/10 bg-[#0b0d10] py-1.5 pr-3 pl-9 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="flex items-center gap-1">
            {(['all', 'verified', 'simulating', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No matching hardware projects"
            description="Adjust your search filter or create a new prototype to start designing in 3D."
            action={
              <button
                type="button"
                onClick={() => setNewProjectModalOpen(true)}
                className="rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Create Prototype
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={(id) => {
                  openProject(id);
                  selectInstance(null);
                  navigate(`/workspace/${id}`);
                }}
                onRename={(id, name) => {
                  renameProject(id, name);
                  toast.success('Renamed project', name);
                }}
                onDuplicate={(id) => {
                  const copy = duplicateProject(id);
                  if (copy) toast.success('Project duplicated', copy.name);
                }}
                onDelete={(p) => setDeleteTarget(p)}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProject(deleteTarget.id);
            toast.info('Project deleted', deleteTarget.name);
          }
        }}
        title="Delete Prototype"
        message={`Delete "${deleteTarget?.name ?? ''}"? All 3D component placements in this prototype will be removed.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
