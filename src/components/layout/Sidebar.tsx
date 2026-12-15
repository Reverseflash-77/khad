import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FolderKanban,
  LayoutDashboard,
  PlusSquare,
  Settings,
  Sparkles,
} from 'lucide-react';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useProjectStore } from '@/stores/useProjectStore';

export function Sidebar() {
  const collapsed = useWorkspaceStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useWorkspaceStore((s) => s.toggleSidebar);
  const setNewProjectModalOpen = useWorkspaceStore((s) => s.setNewProjectModalOpen);
  const activeProjectId = useProjectStore((s) => s.activeProjectId);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/projects', label: 'My Projects', icon: FolderKanban },
    {
      to: `/workspace/${activeProjectId || 'default'}`,
      label: '3D Workspace',
      icon: Cpu,
      isWorkspace: true,
    },
    { to: '/components', label: 'Component Library', icon: Boxes },
    { to: '/simulations', label: 'Simulations', icon: Activity },
    { to: '/ai', label: 'AI Assistant', icon: Sparkles },
    { to: '/docs', label: 'Documentation', icon: BookOpen },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`relative flex h-full shrink-0 flex-col border-r border-white/[0.08] bg-[#0e1116] transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* CircuitMind AI / Khad Logo Header */}
      <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-3.5">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.18)]">
            <Cpu className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold tracking-tight text-slate-100">
                  Khad
                </span>
                <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1 py-0.2 text-[9px] font-medium uppercase tracking-wider text-emerald-300">
                  v0.9
                </span>
              </div>
              <p className="truncate text-[10px] font-medium tracking-wide text-cyan-400/80">
                CircuitMind AI
              </p>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={toggleSidebar}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-slate-100"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* New Prototype Action */}
      <div className="px-2.5 pt-3 pb-1">
        <button
          type="button"
          onClick={() => setNewProjectModalOpen(true)}
          title="New Prototype"
          className={`flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/15 py-2 text-xs font-semibold text-cyan-200 transition-all hover:border-cyan-400/60 hover:bg-cyan-500/25 ${
            collapsed ? 'px-0' : 'px-3'
          }`}
        >
          <PlusSquare className="h-4 w-4 shrink-0 text-cyan-300" />
          {!collapsed && <span>New Prototype</span>}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border border-cyan-500/25 bg-cyan-500/10 text-cyan-300'
                    : 'border border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                } ${collapsed ? 'justify-center' : ''}`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Engine Status Footer */}
      <div className="border-t border-white/[0.08] p-3">
        {collapsed ? (
          <div
            className="mx-auto h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
            title="Local Simulation Engine Ready"
          />
        ) : (
          <div className="rounded-lg border border-white/[0.06] bg-[#141820] px-2.5 py-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-slate-300">Solver Runtime</span>
              <span className="flex items-center gap-1 font-mono-tech text-[10px] text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                READY
              </span>
            </div>
            <p className="mt-1 text-[10px] text-slate-500">
              WebGL Three.js · Local Storage
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
