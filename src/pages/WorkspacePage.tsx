import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { WorkspaceHeader } from '@/components/workspace/WorkspaceHeader';
import { ComponentLibraryPanel } from '@/components/workspace/ComponentLibraryPanel';
import { ViewportCanvas } from '@/components/editor/ViewportCanvas';
import { ViewportToolbar } from '@/components/editor/ViewportToolbar';
import { InspectorOverlay } from '@/components/editor/InspectorOverlay';
import { AIAssistantPanel } from '@/components/ai/AIAssistantPanel';
import { SimulationToolbar } from '@/components/simulation/SimulationToolbar';
import { SimulationBottomPanel } from '@/components/simulation/SimulationBottomPanel';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

export function WorkspacePage() {
  const { projectId } = useParams<{ projectId: string }>();
  const projects = useProjectStore((s) => s.projects);
  const activeProjectId = useProjectStore((s) => s.activeProjectId);
  const openProject = useProjectStore((s) => s.openProject);

  const leftPanelOpen = useWorkspaceStore((s) => s.leftPanelOpen);
  const rightPanelOpen = useWorkspaceStore((s) => s.rightPanelOpen);
  const syncMetrics = useSimulationStore((s) => s.syncMetrics);

  useEffect(() => {
    if (projectId && projectId !== 'default' && projects.some((p) => p.id === projectId)) {
      if (activeProjectId !== projectId) {
        openProject(projectId);
      }
    }
  }, [projectId, projects, activeProjectId, openProject]);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  useEffect(() => {
    syncMetrics(activeProject);
  }, [activeProject, syncMetrics]);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#0b0d10]">
      <WorkspaceHeader />

      {/* Main 3-Panel Engineering Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {leftPanelOpen && <ComponentLibraryPanel />}

        {/* Center 3D Viewport */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <ViewportToolbar />
          <ErrorBoundary>
            <ViewportCanvas />
          </ErrorBoundary>
          <InspectorOverlay />
        </div>

        {rightPanelOpen && <AIAssistantPanel />}
      </div>

      {/* Bottom Simulation Toolbar & Expandable Telemetry Drawer */}
      <SimulationToolbar />
      <SimulationBottomPanel />
    </div>
  );
}
