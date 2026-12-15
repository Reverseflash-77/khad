import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Download,
  PanelLeft,
  PanelRight,
  Pencil,
  Save,
} from 'lucide-react';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Badge } from '@/components/common/Badge';
import { useToast } from '@/hooks/useToast';

export function WorkspaceHeader() {
  const projects = useProjectStore((s) => s.projects);
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const openProject = useProjectStore((s) => s.openProject);
  const renameProject = useProjectStore((s) => s.renameProject);
  const saveActivePrototype = useProjectStore((s) => s.saveActivePrototype);

  const leftPanelOpen = useWorkspaceStore((s) => s.leftPanelOpen);
  const rightPanelOpen = useWorkspaceStore((s) => s.rightPanelOpen);
  const toggleLeftPanel = useWorkspaceStore((s) => s.toggleLeftPanel);
  const toggleRightPanel = useWorkspaceStore((s) => s.toggleRightPanel);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);

  const navigate = useNavigate();
  const toast = useToast();

  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(activeProject?.name ?? '');

  if (!activeProject) return null;

  const commitRename = () => {
    if (draftTitle.trim()) {
      renameProject(activeProject.id, draftTitle);
      toast.success('Project renamed', draftTitle.trim());
    }
    setEditingTitle(false);
  };

  const handleSave = () => {
    saveActivePrototype();
    toast.success('Prototype saved', `"${activeProject.name}" persisted locally.`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeProject, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.khad.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.info('Exported prototype', 'Downloaded Khad hardware JSON specification.');
  };

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101318] px-3">
      {/* Left: Panel toggle + Project switcher & title */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={toggleLeftPanel}
          title={leftPanelOpen ? 'Hide Component Library' : 'Show Component Library'}
          className={`rounded-md border p-1.5 transition-colors ${
            leftPanelOpen
              ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
          }`}
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <select
          value={activeProject.id}
          onChange={(e) => {
            openProject(e.target.value);
            selectInstance(null);
            navigate(`/workspace/${e.target.value}`);
          }}
          className="hidden max-w-[180px] rounded-md border border-white/10 bg-[#0b0d10] px-2 py-1 text-xs text-slate-300 outline-none focus:border-cyan-500/50 sm:block"
          aria-label="Switch prototype project"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        {editingTitle ? (
          <div className="flex items-center gap-1">
            <input
              type="text"
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') setEditingTitle(false);
              }}
              className="rounded border border-cyan-500/50 bg-[#0b0d10] px-2 py-0.5 text-xs font-semibold text-slate-100 outline-none"
            />
            <button
              type="button"
              onClick={commitRename}
              className="rounded p-1 text-emerald-400 hover:bg-white/[0.06]"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraftTitle(activeProject.name);
              setEditingTitle(true);
            }}
            className="group flex min-w-0 items-center gap-1.5 rounded-md px-1.5 py-1 text-left hover:bg-white/[0.04]"
            title="Click to rename prototype"
          >
            <span className="truncate text-xs font-semibold text-slate-100">
              {activeProject.name}
            </span>
            <Pencil className="h-3 w-3 shrink-0 text-slate-500 opacity-0 transition-opacity group-hover:opacity-100" />
          </button>
        )}

        <Badge variant="green" className="hidden md:inline-flex">
          {activeProject.components.length} parts
        </Badge>
      </div>

      {/* Right: Save, Export, AI Panel Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.08]"
          title="Export JSON / BOM"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Export</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
        >
          <Save className="h-3.5 w-3.5" />
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={toggleRightPanel}
          title={rightPanelOpen ? 'Hide AI Assistant' : 'Show AI Assistant'}
          className={`rounded-md border p-1.5 transition-colors ${
            rightPanelOpen
              ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
              : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
          }`}
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
