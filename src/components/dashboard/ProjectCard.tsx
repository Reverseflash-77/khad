import { useState } from 'react';
import { ArrowUpRight, Boxes, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import type { PrototypeProject } from '@/types';
import { Badge } from '@/components/common/Badge';
import { formatRelativeTime } from '@/utils/format';

interface ProjectCardProps {
  project: PrototypeProject;
  onOpen: (projectId: string) => void;
  onRename: (projectId: string, name: string) => void;
  onDuplicate: (projectId: string) => void;
  onDelete: (project: PrototypeProject) => void;
}

export function ProjectCard({
  project,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}: ProjectCardProps) {
  const [renaming, setRenaming] = useState(false);
  const [draftName, setDraftName] = useState(project.name);

  const statusVariant =
    project.status === 'verified' ? 'green' : project.status === 'simulating' ? 'cyan' : 'neutral';

  const saveRename = () => {
    if (draftName.trim()) {
      onRename(project.id, draftName);
    }
    setRenaming(false);
  };

  return (
    <div className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111419] p-4 transition-all hover:border-cyan-500/35 hover:bg-[#141820]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {renaming ? (
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  autoFocus
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveRename();
                    if (e.key === 'Escape') setRenaming(false);
                  }}
                  className="w-full rounded border border-cyan-500/50 bg-[#0b0d10] px-2 py-0.5 text-xs font-semibold text-slate-100 outline-none"
                />
                <button
                  type="button"
                  onClick={saveRename}
                  className="rounded p-1 text-emerald-400 hover:bg-white/[0.06]"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setRenaming(false)}
                  className="rounded p-1 text-slate-400 hover:bg-white/[0.06]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <h3 className="truncate text-sm font-semibold text-slate-100 group-hover:text-cyan-200">
                {project.name}
              </h3>
            )}
            <p className="mt-0.5 text-[11px] text-slate-500">{project.category}</p>
          </div>
          <Badge variant={statusVariant}>{project.status}</Badge>
        </div>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
          {project.description}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <Boxes className="h-3.5 w-3.5 text-cyan-400" />
            {project.components.length}
          </span>
          <span>{project.simulationCount} sims</span>
          <span className="hidden sm:inline text-slate-500">
            {formatRelativeTime(project.updatedAt)}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setDraftName(project.name);
              setRenaming(true);
            }}
            className="rounded p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
            title="Rename project"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDuplicate(project.id)}
            className="rounded p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
            title="Duplicate project"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(project)}
            className="rounded p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
            title="Delete project"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="ml-1 inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 transition-colors hover:bg-cyan-500 hover:text-slate-950"
          >
            Open
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
