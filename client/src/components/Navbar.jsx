import { LogOut, Menu } from 'lucide-react';
import { APP_NAME } from '../utils/navigation';

export function Navbar({ user, onMenuToggle, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/95 px-4 backdrop-blur lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden" type="button" onClick={onMenuToggle} aria-label="Open navigation menu">
          <Menu size={22} />
        </button>
        <p className="truncate text-sm font-semibold text-slate-100 sm:text-base">{APP_NAME}</p>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-slate-100">{user?.name ?? 'User'}</p>
          <p className="text-xs text-slate-400">{user.role?.toLowerCase()}</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800" type="button" onClick={onLogout}>
          <LogOut size={16} /><span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
