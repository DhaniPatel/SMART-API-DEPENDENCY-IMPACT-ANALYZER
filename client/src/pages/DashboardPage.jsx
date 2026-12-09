import { ModulePlaceholderPage } from './ModulePlaceholderPage';
import DashboardStats from '../components/DashboardStats';

export function DashboardPage() {
  const sampleStats = { totalProjects: 3, totalApis: 48, totalDependencies: 132, highestRisk: 'HIGH' };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">Phase 1</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Dashboard</h1>
      </div>

      <DashboardStats stats={sampleStats} />

      <ModulePlaceholderPage title="Analytics" description="More detailed charts, risk distribution, and scan history will be added in the Dashboard Analytics module." />
    </div>
  );
}
