import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Cpu, Layers, Plus } from 'lucide-react';
import { Modal } from './Modal';
import { Badge } from './Badge';
import { QUICK_START_TEMPLATES } from '@/services/templates';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useToast } from '@/hooks/useToast';

export function NewPrototypeModal() {
  const open = useWorkspaceStore((s) => s.newProjectModalOpen);
  const setOpen = useWorkspaceStore((s) => s.setNewProjectModalOpen);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const createProject = useProjectStore((s) => s.createProject);
  const createFromTemplate = useProjectStore((s) => s.createFromTemplate);

  const navigate = useNavigate();
  const toast = useToast();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Robotics');
  const [description, setDescription] = useState('');

  const handleCreateBlank = (e: FormEvent) => {
    e.preventDefault();
    const project = createProject({
      name: name || 'Untitled Prototype',
      category,
      description:
        description || 'Modular virtual hardware assembly initialized with an engineering baseplate.',
    });
    selectInstance(null);
    setOpen(false);
    setName('');
    setDescription('');
    toast.success('Prototype created', `Opened "${project.name}" in 3D Workspace.`);
    navigate(`/workspace/${project.id}`);
  };

  const handleUseTemplate = (templateId: string) => {
    const template = QUICK_START_TEMPLATES.find((t) => t.id === templateId);
    if (!template) return;
    const project = createFromTemplate(template);
    selectInstance(null);
    setOpen(false);
    toast.success('Template loaded', `Created "${project.name}" (${project.components.length} parts).`);
    navigate(`/workspace/${project.id}`);
  };

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Create New Hardware Prototype"
      subtitle="Start from a blank engineering breadboard or instantiate a verified Khad architecture."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        <form onSubmit={handleCreateBlank} className="space-y-3 rounded-xl border border-white/[0.08] bg-[#0b0d10]/70 p-4">
          <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
            <Plus className="h-3.5 w-3.5" />
            <span>Blank Prototype</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Prototype Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., 6-Axis Pan-Tilt Gimbal"
                className="w-full rounded-lg border border-white/10 bg-[#111419] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/60"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Domain
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#111419] px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-500/60"
              >
                <option value="Robotics">Robotics</option>
                <option value="IoT & Sensing">IoT & Sensing</option>
                <option value="Autonomous Systems">Autonomous Systems</option>
                <option value="Power Electronics">Power Electronics</option>
                <option value="Mechatronics">Mechatronics</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-400">
              Engineering Notes
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief hardware specification or design target..."
              className="w-full rounded-lg border border-white/10 bg-[#111419] px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/60"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              <Layers className="h-3.5 w-3.5" />
              Create Blank Workspace
            </button>
          </div>
        </form>

        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Quick-Start Templates</span>
            <span className="text-[11px] text-slate-500">Pre-configured 3D assemblies</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {QUICK_START_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleUseTemplate(tpl.id)}
                className="group flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#161b22]/70 p-3.5 text-left transition-all hover:border-cyan-500/40 hover:bg-[#161b22]"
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
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Boxes className="h-3 w-3 text-emerald-400" />
                    {tpl.components.length} components
                  </span>
                  <span className="font-mono-tech text-cyan-300">{tpl.estimatedPowerW}W est.</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
