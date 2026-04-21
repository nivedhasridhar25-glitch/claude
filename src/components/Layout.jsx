import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import { NAV, ROLES } from '../lib/roles.js';
import Icon from './Icon.jsx';
import Avatar from './Avatar.jsx';

export default function Layout({ children }) {
  const { session, logout, resetDemo } = useStore();
  const navigate = useNavigate();
  const role = session?.role;
  const roleMeta = ROLES[role];

  const items = NAV.filter((n) => n.roles.includes(role));

  return (
    <div className="min-h-full flex">
      <aside className="w-64 shrink-0 bg-ink-900 text-ink-100 flex flex-col">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-ink-800">
          <div className="w-9 h-9 rounded-lg bg-brand-500 flex items-center justify-center font-bold">T</div>
          <div>
            <div className="font-semibold leading-tight">TPPS Connect</div>
            <div className="text-[11px] text-ink-400">School Management</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {items.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-2.5 text-sm font-medium border-l-2 ${
                  isActive ? 'bg-ink-800 text-white border-brand-400' : 'text-ink-300 border-transparent hover:bg-ink-800/70 hover:text-white'
                }`
              }
            >
              <Icon name={n.icon} className="w-4.5 h-4.5" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-ink-800">
          <button onClick={resetDemo} className="w-full text-xs text-ink-400 hover:text-ink-200 text-left">Reset demo data ↻</button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-ink-100 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className={`pill text-white ${roleMeta.color}`}>{roleMeta.label}</span>
            <span className="text-sm text-ink-500 hidden sm:inline">Tharan Pillai Public School · 2025-26</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/broadcasts" className="relative text-ink-500 hover:text-ink-800" title="Broadcasts">
              <Icon name="bell" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            </Link>
            <div className="flex items-center gap-2">
              <Avatar name={session?.name} size="sm" />
              <div className="hidden md:block">
                <div className="text-sm font-medium text-ink-800 leading-tight">{session?.name}</div>
                <div className="text-[11px] text-ink-500">{roleMeta.label}</div>
              </div>
            </div>
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className="btn-ghost"
              title="Sign out"
            >
              <Icon name="logout" className="w-4 h-4" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-ink-50">
          <div className="max-w-7xl mx-auto px-6 py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
