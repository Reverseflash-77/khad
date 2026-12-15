import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { WorkspacePage } from '@/pages/WorkspacePage';
import { ComponentLibraryPage } from '@/pages/ComponentLibraryPage';
import { SimulationsPage } from '@/pages/SimulationsPage';
import { AIAssistantPage } from '@/pages/AIAssistantPage';
import { DocumentationPage } from '@/pages/DocumentationPage';
import { SettingsPage } from '@/pages/SettingsPage';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/workspace/:projectId" element={<WorkspacePage />} />
            <Route path="/components" element={<ComponentLibraryPage />} />
            <Route path="/simulations" element={<SimulationsPage />} />
            <Route path="/ai" element={<AIAssistantPage />} />
            <Route path="/docs" element={<DocumentationPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
