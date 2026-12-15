import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'cyan' | 'green' | 'amber' | 'red';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-white/[0.05] text-slate-300 border-white/10',
  cyan: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  green: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  red: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
