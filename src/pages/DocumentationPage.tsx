import { BookOpen, Cpu, Keyboard, Layers, Server, Zap } from 'lucide-react';

export function DocumentationPage() {
  return (
    <div className="flex-1 overflow-y-auto bg-[#0b0d10] p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
            <BookOpen className="h-4 w-4" />
            Khad Engineering Manual
          </div>
          <h1 className="mt-1 text-xl font-semibold text-slate-100">
            Platform Architecture & Workspace Guide
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Reference documentation for the Khad virtual hardware prototyping frontend and future
            backend solver integration.
          </p>
        </div>

        {/* Keyboard Shortcuts */}
        <section className="rounded-xl border border-white/[0.08] bg-[#111419] p-5">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Keyboard className="h-4 w-4 text-cyan-400" />
            3D Viewport Controls & Shortcuts
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
            {[
              ['Left Drag', 'Orbit camera around target (3D mode)'],
              ['Right Drag / Shift + Drag', 'Pan camera across ground plane'],
              ['Scroll Wheel', 'Zoom in / out smoothly'],
              ['W / E / R', 'Switch Translate / Rotate / Scale gizmo'],
              ['Delete / Backspace', 'Remove currently selected component'],
              ['Escape', 'Deselect active hardware node'],
            ].map(([key, desc]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0b0d10] px-3 py-2"
              >
                <span className="font-mono-tech text-[11px] font-semibold text-cyan-300">{key}</span>
                <span className="text-slate-400">{desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Modular Backend Integration Blueprint */}
        <section className="rounded-xl border border-white/[0.08] bg-[#111419] p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
            <Server className="h-4 w-4 text-emerald-400" />
            Backend Integration Readiness
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Khad&apos;s TypeScript domain models (<code className="text-cyan-300">src/types/</code>) and
            services (<code className="text-cyan-300">src/services/</code>) are decoupled from UI views so
            you can swap <code className="text-cyan-300">localStorage</code> and mock responses for live
            APIs without rewriting components:
          </p>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-white/[0.06] bg-[#0b0d10] p-3">
              <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
                <Layers className="h-3.5 w-3.5" />
                FastAPI + PostgreSQL
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Replace <code className="text-slate-200">storageService</code> with REST/GraphQL
                project endpoints (<code className="text-slate-200">PrototypeProject</code> JSON).
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#0b0d10] p-3">
              <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                <Cpu className="h-3.5 w-3.5" />
                PyBullet Physics
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Stream <code className="text-slate-200">PhysicsSettings</code> & component transforms
                over WebSocket to step rigid-body kinematics.
              </p>
            </div>
            <div className="rounded-lg border border-white/[0.06] bg-[#0b0d10] p-3">
              <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                <Zap className="h-3.5 w-3.5" />
                CircuitMind LLM + SPICE
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Point <code className="text-slate-200">mockAiService</code> to an LLM synthesis
                endpoint returning <code className="text-slate-200">AIResponsePayload</code>.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
