import { Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { AuthPage } from '../pages/AuthPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardPage } from '../pages/DashboardPage';
import ProjectsPage from '../pages/ProjectsPage';
import { RepositoryUploadPage } from '../pages/RepositoryUploadPage';
import { ApiExplorerPage } from '../pages/ApiExplorerPage';
import { DependencyExplorerPage } from '../pages/DependencyExplorerPage';
import { GraphVisualizationPage } from '../pages/GraphVisualizationPage';
import { ImpactAnalysisPage } from '../pages/ImpactAnalysisPage';
import { ReportsPage } from '../pages/ReportsPage';
import { SettingsPage } from '../pages/SettingsPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/repositories/upload" element={<RepositoryUploadPage />} />
          <Route path="/apis" element={<ApiExplorerPage />} />
          <Route path="/dependencies" element={<DependencyExplorerPage />} />
          <Route path="/graph" element={<GraphVisualizationPage />} />
          <Route path="/impact" element={<ImpactAnalysisPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
