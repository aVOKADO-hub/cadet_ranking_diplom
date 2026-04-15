import { NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';

const navItems = [
  { to: '/',            icon: '◈', label: 'Дашборд',    roles: ['cadet','officer','admin'] },
  { to: '/leaderboard', icon: '◉', label: 'Рейтинг',    roles: ['cadet','officer','admin'] },
  { to: '/tasks',       icon: '◧', label: 'Завдання',   roles: ['cadet','officer','admin'] },
  { to: '/officer',     icon: '◈', label: 'Панель офіцера', roles: ['officer','admin'] },
];

export default function Layout() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const visible = navItems.filter((n) => n.roles.includes(user?.role));

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 bg-olive-800/90 border-r border-olive-600/40 flex flex-col py-6 px-4 shrink-0">
        <div className="mb-8">
          <h1 className="font-display text-2xl tracking-widest text-gold-400">CADET</h1>
          <p className="font-display text-2xl tracking-widest text-olive-300">RANK</p>
          <div className="mt-1 h-px bg-gradient-to-r from-gold-500/60 to-transparent" />
        </div>

        <nav className="flex-1 space-y-1">
          {visible.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded text-sm font-body transition-all ${
                  isActive
                    ? 'bg-gold-500/20 text-gold-400 border-l-2 border-gold-500'
                    : 'text-olive-200 hover:bg-olive-700/60 hover:text-white'
                }`
              }
            >
              <span className="text-lg">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        {user && (
          <div className="mt-6 pt-4 border-t border-olive-600/40">
            <p className="text-xs text-olive-400 font-mono mb-0.5">{user.callsign}</p>
            <p className="text-sm text-white font-medium truncate">{user.name}</p>
            <span className="inline-block mt-1 text-xs text-gold-400 font-mono">
              Рівень {user.level} · {user.xp} XP
            </span>
            <button
              onClick={() => dispatch(logout())}
              className="mt-3 text-xs text-olive-400 hover:text-red-400 transition-colors w-full text-left"
            >
              ⏻ Вийти
            </button>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
