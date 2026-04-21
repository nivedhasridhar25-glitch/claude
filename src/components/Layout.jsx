import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../store/store.jsx';
import { NAV, ROLES } from '../lib/roles.js';
import Avatar from './Avatar.jsx';

export default function Layout({ children }) {
  const { session, logout, resetDemo } = useStore();
  const navigate = useNavigate();
  const role = session?.role;
  const roleMeta = ROLES[role];

  const items = NAV.filter((n) => n.roles.includes(role));

  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-white border-b border-ink-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="h-14 flex items-center justify-between gap-6">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-7 h-7 rounded-md bg-brand-600 flex items-center justify-center text-white font-bold text-sm">T</div>
              <div className="leading-tight">
                <div className="font-semibold text-ink-900 text-sm">TPPS Connect</div>
                <div className="text-[10px] text-ink-500 -mt-0.5">Tharan Pillai Public School</div>
              </div>
            </Link>

            <div className="flex items-center gap-3">
              <span className={`pill text-white ${roleMeta.color}`}>{roleMeta.label}</span>
              <div className="flex items-center gap-2">
                <Avatar name={session?.name} size="sm" />
                <div className="hidden md:block leading-tight">
                  <div className="text-sm font-medium text-ink-800">{session?.name}</div>
                  <div className="text-[11px] text-ink-500">2025-26</div>
                </div>
              </div>
              <button onClick={resetDemo} className="text-xs text-ink-500 hover:text-ink-800" title="Reset demo data">Reset</button>
              <button
                onClick={() => { logout(); navigate('/login'); }}
                className="text-sm text-ink-600 hover:text-ink-900 font-medium"
              >
                Sign out
              </button>
            </div>
          </div>

          <nav className="-mb-px flex items-center gap-1 overflow-x-auto whitespace-nowrap">
            {items.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? 'border-brand-600 text-brand-700'
                      : 'border-transparent text-ink-600 hover:text-ink-900'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 bg-ink-50">
        <div className="max-w-7xl mx-auto px-6 py-6">{children}</div>
      </main>
    </div>
  );
}
