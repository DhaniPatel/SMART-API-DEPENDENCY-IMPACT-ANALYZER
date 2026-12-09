import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function DashboardStats({ stats }) {
  const data = [
    { name: 'Mon', scans: 4 },
    { name: 'Tue', scans: 7 },
    { name: 'Wed', scans: 3 },
    { name: 'Thu', scans: 6 },
    { name: 'Fri', scans: 8 },
    { name: 'Sat', scans: 2 },
    { name: 'Sun', scans: 5 },
  ];

  const { totalProjects = 0, totalApis = 0, totalDependencies = 0, highestRisk = 'N/A' } = stats ?? {};

  return (
    <section className="mx-auto max-w-5xl">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">Projects</p>
          <p className="mt-2 text-2xl font-bold text-slate-100">{totalProjects}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">Detected APIs</p>
          <p className="mt-2 text-2xl font-bold text-slate-100">{totalApis}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">Dependencies</p>
          <p className="mt-2 text-2xl font-bold text-slate-100">{totalDependencies}</p>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-sm text-slate-400">Highest Risk</p>
          <p className="mt-2 text-2xl font-bold text-amber-400">{highestRisk}</p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900/60 p-4">
        <h3 className="text-sm font-semibold text-slate-200">Recent Scans</h3>
        <div className="mt-3 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#475569" />
              <YAxis stroke="#475569" />
              <Tooltip />
              <Area type="monotone" dataKey="scans" stroke="#06b6d4" fillOpacity={1} fill="url(#colorScans)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

export default DashboardStats;
