import { useMemo, useState } from 'react';
import { Boxes, Layers, Plus, Search, Trash2 } from 'lucide-react';
import { COMPONENT_CATALOG, COMPONENT_CATEGORIES } from '@/services/componentCatalog';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useToast } from '@/hooks/useToast';
import type { ComponentCategory } from '@/types';

export function ComponentLibraryPanel() {
  const [activeTab, setActiveTab] = useState<'library' | 'hierarchy'>('library');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ComponentCategory | 'all'>('all');

  const addComponentToScene = useProjectStore((s) => s.addComponentToScene);
  const removeSceneComponent = useProjectStore((s) => s.removeSceneComponent);
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );

  const selectedInstanceId = useWorkspaceStore((s) => s.selectedInstanceId);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const toast = useToast();

  const filteredComponents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return COMPONENT_CATALOG.filter((comp) => {
      const matchesCat = selectedCategory === 'all' || comp.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        comp.name.toLowerCase().includes(q) ||
        comp.description.toLowerCase().includes(q) ||
        comp.category.toLowerCase().includes(q) ||
        comp.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory]);

  const handleAdd = (definitionId: string, name: string) => {
    const created = addComponentToScene(definitionId);
    if (created) {
      selectInstance(created.instanceId);
      toast.success('Added to scene', `${name} placed on workspace grid.`);
    }
  };

  return (
    <div className="flex h-full w-72 shrink-0 flex-col border-r border-white/[0.08] bg-[#101318]">
      {/* Panel Tabs: Library vs Scene Outliner */}
      <div className="flex items-center border-b border-white/[0.08] px-2 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab('library')}
          className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 pb-2 text-xs font-medium transition-colors ${
            activeTab === 'library'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Boxes className="h-3.5 w-3.5" />
          Components
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('hierarchy')}
          className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 pb-2 text-xs font-medium transition-colors ${
            activeTab === 'hierarchy'
              ? 'border-cyan-400 text-cyan-300'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Scene ({activeProject?.components.length ?? 0})
        </button>
      </div>

      {activeTab === 'library' ? (
        <>
          {/* Search Input */}
          <div className="border-b border-white/[0.06] p-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search servos, MCUs, sensors..."
                className="w-full rounded-lg border border-white/10 bg-[#0b0d10] py-1.5 pr-3 pl-8 text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/50"
              />
            </div>

            {/* Category Pills */}
            <div className="mt-2 flex flex-wrap gap-1">
              {COMPONENT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'bg-white/[0.04] text-slate-400 border border-transparent hover:bg-white/[0.08] hover:text-slate-200'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Component Cards */}
          <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
            {filteredComponents.length === 0 ? (
              <div className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
                No components match "{search}".
              </div>
            ) : (
              filteredComponents.map((comp) => (
                <div
                  key={comp.id}
                  className="group rounded-lg border border-white/[0.07] bg-[#151921] p-2.5 transition-all hover:border-cyan-500/35 hover:bg-[#181d27]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate text-xs font-semibold text-slate-100 group-hover:text-cyan-200">
                        {comp.name}
                      </h4>
                      <span className="text-[10px] capitalize text-cyan-400/80">
                        {comp.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAdd(comp.id, comp.shortName)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-1 text-[10px] font-semibold text-cyan-300 transition-colors hover:bg-cyan-500 hover:text-slate-950"
                      title={`Add ${comp.name} to 3D scene`}
                    >
                      <Plus className="h-3 w-3" />
                      Add
                    </button>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-slate-400">
                    {comp.description}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-slate-500">
                    {comp.electrical.voltageNominalV !== undefined && (
                      <span className="text-slate-300">{comp.electrical.voltageNominalV}V</span>
                    )}
                    {comp.electrical.currentDrawMa !== undefined && comp.electrical.currentDrawMa > 0 && (
                      <span className="text-emerald-400">{comp.electrical.currentDrawMa}mA</span>
                    )}
                    {comp.electrical.resistanceOhm !== undefined && (
                      <span className="text-amber-300">{comp.electrical.resistanceOhm}Ω</span>
                    )}
                    {comp.electrical.capacitanceUf !== undefined && (
                      <span className="text-amber-300">{comp.electrical.capacitanceUf}µF</span>
                    )}
                    <span>{comp.physical.massGrams}g</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        /* Scene Hierarchy Outliner */
        <div className="flex-1 space-y-1 overflow-y-auto p-2.5">
          {!activeProject || activeProject.components.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">
              Scene is empty. Add components from the Library tab.
            </div>
          ) : (
            activeProject.components.map((item) => {
              const selected = item.instanceId === selectedInstanceId;
              return (
                <div
                  key={item.instanceId}
                  onClick={() => selectInstance(item.instanceId)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                    selected
                      ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                      : 'border-white/[0.06] bg-[#151921]/70 text-slate-300 hover:bg-[#181d27]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">{item.name}</p>
                    <p className="font-mono-tech text-[10px] text-slate-500">
                      [{item.position.map((n) => n.toFixed(1)).join(', ')}]
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeSceneComponent(item.instanceId);
                      if (selected) selectInstance(null);
                    }}
                    className="rounded p-1 text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                    title="Delete component"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
