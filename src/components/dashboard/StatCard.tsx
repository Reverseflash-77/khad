import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'cyan' | 'green' | 'amber';
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'cyan',
}: StatCardProps) {
  const accentClasses =
    accent === 'green'
      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
      : accent === 'amber'
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
        : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300';

  return (
    <div className="rounded-xl border border-white/[0.08] bg-[#111419] p-4 transition-colors hover:border-white/15">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-400">{label}</p>
          <p className="font-mono-tech mt-1.5 text-2xl font-semibold text-slate-100">{value}</p>
          {sublabel && <p className="mt-1 text-[11px] text-slate-500">{sublabel}</p>}
        </div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg border ${accentClasses}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
