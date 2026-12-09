import {
  BarChart3,
  Boxes,
  FileBarChart,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  Network,
  SearchCode,
  Settings,
  Upload,
} from 'lucide-react';

export const APP_NAME = 'Smart API Dependency Impact Analyzer';

export const dashboardNavigation = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Repository Upload', to: '/repositories/upload', icon: Upload },
  { label: 'API Explorer', to: '/apis', icon: SearchCode },
  { label: 'Dependency Explorer', to: '/dependencies', icon: Network },
  { label: 'Graph Visualization', to: '/graph', icon: GitBranch },
  { label: 'Impact Analysis', to: '/impact', icon: Boxes },
  { label: 'Reports', to: '/reports', icon: FileBarChart },
  { label: 'Settings', to: '/settings', icon: Settings },
];
