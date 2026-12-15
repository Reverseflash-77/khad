import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Info, Plus, Search } from 'lucide-react';
import { COMPONENT_CATALOG, COMPONENT_CATEGORIES } from '@/services/componentCatalog';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Badge } from '@/components/common/Badge';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/hooks/useToast';
import type { ComponentCategory, ComponentDefinition } from '@/types';

export function ComponentLibraryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ComponentCategory | 'all'>('all');
  const [inspectItem, setInspectItem] = useState<ComponentDefinition | null>(null);

  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const addComponentToScene = useProjectStore((s) => s.addComponentToScene);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const navigate = useNavigate();
  const toast = useToast();

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, category]);

  const handleInsert = (def: ComponentDefinition) => {
    const created = addComponentToScene(def.id);
    if (created) {
      selectInstance(created.instanceId);
      toast.success(
        'Component added',
        `Inserted ${def.shortName} into "${activeProject?.name ?? 'Workspace'}".`
      );
      navigate(`/workspace/${activeProject?.id ?? 'default'}`);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Component Library</h1>
            <p className="text-xs text-slate-400">
              Verified electronics, sensors, actuators, and structural hardware ready for 3D placement.
            </p>
          </div>
          <Badge variant="cyan">{COMPONENT_CATALOG.length} catalog modules</Badge>
        </div>

        {/* Search & Categories */}
        <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#111419] p-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resistors, servos, ESP32, batteries..."
              className="w-full rounded-lg border border-white/10 bg-[#0b0d10] py-1.5 pr-3 pl-9 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {COMPONENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  category === cat.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-white/[0.04] text-slate-400 border border-transparent hover:bg-white/[0.08] hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111419] p-4 transition-colors hover:border-cyan-500/35"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-100">{item.name}</h3>
                    <span className="text-[11px] capitalize text-cyan-400">{item.category}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectItem(item)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                    title="Inspect datasheet"
                  >
                    <Info className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>

                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg border border-white/[0.06] bg-[#0b0d10]/70 p-2 font-mono-tech text-[11px]">
                  <span className="text-slate-400">
                    Mass: <strong className="text-slate-200">{item.physical.massGrams}g</strong>
                  </span>
                  <span className="text-slate-400">
                    Bus:{' '}
                    <strong className="text-cyan-300">
                      {item.electrical.signalType ?? 'PASSIVE'}
                    </strong>
                  </span>
                  {item.electrical.voltageNominalV !== undefined && (
                    <span className="text-slate-400">
                      Volt:{' '}
                      <strong className="text-slate-200">{item.electrical.voltageNominalV}V</strong>
                    </span>
                  )}
                  {item.electrical.currentDrawMa !== undefined && item.electrical.currentDrawMa > 0 && (
                    <span className="text-slate-400">
                      Draw:{' '}
                      <strong className="text-emerald-300">{item.electrical.currentDrawMa}mA</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                <span className="truncate text-[11px] text-slate-500">{item.physical.material}</span>
                <button
                  type="button"
                  onClick={() => handleInsert(item)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add to Active
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={inspectItem !== null}
        onClose={() => setInspectItem(null)}
        title={inspectItem?.name ?? ''}
        subtitle={inspectItem?.physical.material}
      >
        {inspectItem && (
          <div className="space-y-4 text-xs">
            <p className="leading-relaxed text-slate-300">{inspectItem.description}</p>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#0b0d10] p-3 font-mono-tech text-[11px]">
              <div>
                <span className="text-slate-500">Dimensions (mm):</span>
                <p className="text-slate-200">{inspectItem.physical.dimensionsMm.join(' × ')}</p>
              </div>
              <div>
                <span className="text-slate-500">Mass:</span>
                <p className="text-slate-200">{inspectItem.physical.massGrams} g</p>
              </div>
              <div>
                <span className="text-slate-500">Signal Interface:</span>
                <p className="text-cyan-300">{inspectItem.electrical.signalType ?? 'PASSIVE'}</p>
              </div>
              <div>
                <span className="text-slate-500">Geometry Preset:</span>
                <p className="text-emerald-300">{inspectItem.geometry}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectItem(null)}
                className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-slate-300 hover:bg-white/[0.08]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = inspectItem;
                  setInspectItem(null);
                  handleInsert(target);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-500 px-3.5 py-1.5 font-semibold text-slate-950 hover:bg-cyan-400"
              >
                <Boxes className="h-3.5 w-3.5" />
                Insert in 3D Workspace
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
