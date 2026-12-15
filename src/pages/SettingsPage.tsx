import { useState } from 'react';
import { RotateCcw, Settings } from 'lucide-react';
import { useProjectStore } from '@/stores/useProjectStore';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useToast } from '@/hooks/useToast';

export function SettingsPage() {
  const settings = useProjectStore((s) => s.settings);
  const updateSettings = useProjectStore((s) => s.updateSettings);
  const resetAllData = useProjectStore((s) => s.resetAllData);
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-2.5">
          <Settings className="h-5 w-5 text-cyan-400" />
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Workspace Settings</h1>
            <p className="text-xs text-slate-400">
              Configure CAD snapping, 3D rendering quality, and local persistence.
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#111419] p-5">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div>
              <p className="text-xs font-semibold text-slate-100">Engineering Units</p>
              <p className="text-[11px] text-slate-400">Default dimensional display unit</p>
            </div>
            <select
              value={settings.units}
              onChange={(e) => {
                updateSettings({ units: e.target.value as 'mm' | 'cm' | 'm' });
                toast.info('Units updated', `Display unit set to ${e.target.value}.`);
              }}
              className="rounded-lg border border-white/10 bg-[#0b0d10] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-500/50"
            >
              <option value="mm">Millimeters (mm)</option>
              <option value="cm">Centimeters (cm)</option>
              <option value="m">Meters (m)</option>
            </select>
          </div>

          {[
            {
              key: 'gridSnap' as const,
              title: 'Transform Grid Snapping',
              desc: 'Snap moved components to 0.1m increments in the 3D scene',
            },
            {
              key: 'showGrid' as const,
              title: 'Show CAD Reference Grid',
              desc: 'Render infinite ground reference grid in the 3D viewport',
            },
            {
              key: 'showAxes' as const,
              title: 'Show XYZ Origin Axes',
              desc: 'Display RGB coordinate axes helper at world origin (0, 0, 0)',
            },
            {
              key: 'highQualityShadows' as const,
              title: 'High-Quality Soft Shadows',
              desc: 'Enable shadow mapping for hardware meshes (disable for low-power GPUs)',
            },
            {
              key: 'autoSaveLocal' as const,
              title: 'Auto-Save Prototypes to LocalStorage',
              desc: 'Automatically persist component edits and project metadata locally',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between border-b border-white/[0.06] pb-3 last:border-b-0 last:pb-0"
            >
              <div>
                <p className="text-xs font-semibold text-slate-100">{item.title}</p>
                <p className="text-[11px] text-slate-400">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                className="h-4 w-4 accent-cyan-400"
              />
            </label>
          ))}
        </div>

        {/* Local Data Management */}
        <div className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-5">
          <div>
            <p className="text-xs font-semibold text-rose-200">Reset Local Workspace Data</p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Restore default sample prototypes, simulation history, and workspace preferences.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAllData();
          toast.success('Workspace reset', 'Restored default Khad sample prototypes.');
        }}
        title="Reset Local Workspace Data"
        message="This will erase any custom projects stored in your browser's localStorage and restore the factory sample prototypes."
        confirmLabel="Reset All"
      />
    </div>
  );
}
