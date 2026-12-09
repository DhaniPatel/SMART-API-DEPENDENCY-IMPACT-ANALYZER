import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { APP_NAME, dashboardNavigation } from '../utils/navigation';

export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && <button className="fixed inset-0 z-40 bg-slate-950/70 lg:hidden" type="button" aria-label="Close navigation menu" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-slate-900 transition-transform lg:static lg:z-20 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5 lg:hidden">
          <span className="text-sm font-semibold text-slate-100">Navigation</span>
          <button className="rounded-lg p-2 text-slate-300 hover:bg-slate-800" type="button" onClick={onClose} aria-label="Close navigation menu"><X size={20} /></button>
        </div>
        <div className="hidden h-16 items-center border-b border-slate-800 px-5 lg:flex"><span className="text-sm font-semibold text-cyan-400">{APP_NAME}</span></div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Dashboard navigation">
          {dashboardNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={onClose} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800 hover:text-slate-100'}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
