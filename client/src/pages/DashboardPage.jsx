import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import XpBar from '../components/common/XpBar';

const LEVEL_TITLES = [
  'Рекрут', 'Курсант', 'Єфрейтор', 'Молодший сержант',
  'Сержант', 'Старший сержант', 'Штаб-сержант',
  'Молодший лейтенант', 'Лейтенант', 'Старший лейтенант', 'Капітан',
];

export default function DashboardPage() {
  const { user } = useSelector((s) => s.auth);
  const [badges, setBadges] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ completedTasks: 0, achievements: 0, rank: '-' });

  useEffect(() => {
    if (!user?._id) return;

    api.get(`/achievements/user/${user._id}`)
      .then(({ data }) => setBadges(data.data || []))
      .catch(() => { });

    api.get(`/gamification/xp-log/${user._id}`)
      .then(({ data }) => setLogs(data.data || []))
      .catch(() => { });

    api.get(`/gamification/stats/${user._id}`)
      .then(({ data }) => setStats(data.data || stats))
      .catch(() => { });
  }, [user?._id]);

  const u = user ?? {};
  const title = u.title ?? LEVEL_TITLES[(u.level ?? 1) - 1];

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} хв тому`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} год тому`;
    const days = Math.floor(hours / 24);
    return `${days} дн. тому`;
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <p className="font-mono text-olive-400 text-sm tracking-widest uppercase">Особистий дашборд</p>
        <h2 className="font-display text-4xl tracking-widest text-white mt-0.5">
          {u.callsign}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Profile card */}
        <div className="card p-5 md:col-span-1">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-lg bg-olive-700 border-2 border-gold-500/50
                            flex items-center justify-center text-3xl font-display text-gold-400">
              {u.callsign?.[0] ?? 'C'}
            </div>
            <div>
              <p className="font-semibold text-white text-lg leading-tight">{u.name}</p>
              <p className="text-sm text-olive-300">{u.unit}</p>
              <span className="rank-badge mt-1">{title}</span>
            </div>
          </div>

          <div className="flex justify-between items-center mb-3">
            <div className="text-center">
              <p className="font-display text-3xl text-gold-400">{u.level}</p>
              <p className="text-xs text-olive-400 font-mono">РІВЕНЬ</p>
            </div>
            <div className="text-center">
              <p className="font-display text-3xl text-white">{u.xp?.toLocaleString()}</p>
              <p className="text-xs text-olive-400 font-mono">ЗАГАЛЬНИЙ XP</p>
            </div>
          </div>

          <XpBar
            xp={u.xp}
            xpProgress={u.xpProgress}
            xpNeeded={u.xpNeeded}
            progressPercent={u.progressPercent}
            level={u.level}
          />
        </div>

        {/* Stats */}
        <div className="card p-5 md:col-span-2 grid grid-cols-3 gap-4 content-start">
          {[
            { label: 'Завдань виконано', value: stats.completedTasks, icon: '◧' },
            { label: 'Бейджів отримано', value: stats.achievements, icon: '◈' },
            { label: 'Місце у рейтингу', value: `#${stats.rank}`, icon: '◉' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-olive-700/50 rounded-lg p-4 text-center">
              <p className="text-2xl text-olive-300 mb-1">{icon}</p>
              <p className="font-display text-3xl text-gold-400">{value}</p>
              <p className="text-xs text-olive-400 font-mono mt-1 leading-snug">{label}</p>
            </div>
          ))}

          {/* Badges row */}
          <div className="col-span-3">
            <p className="text-xs font-mono text-olive-400 mb-2 tracking-widest uppercase">Останні бейджі</p>
            <div className="flex gap-3 flex-wrap">
              {badges.length === 0 && (
                <p className="text-xs text-olive-500 italic">Ще немає бейджів</p>
              )}
              {badges.map((b) => (
                <div
                  key={b._id}
                  className="flex items-center gap-2 bg-olive-700/50 border border-olive-600/40
                             rounded-lg px-3 py-2 hover:border-gold-500/50 transition-colors"
                  title={b.description}
                >
                  <span className="text-xl">{b.icon}</span>
                  <span className="text-sm font-body text-white">{b.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* XP Log */}
        <div className="card p-5 md:col-span-3">
          <p className="text-xs font-mono text-olive-400 mb-3 tracking-widest uppercase">
            Журнал нарахувань XP
          </p>
          <div className="space-y-2">
            {logs.length === 0 && (
              <p className="text-xs text-olive-500 italic py-4 text-center">Журнал порожній</p>
            )}
            {logs.map((entry) => (
              <div
                key={entry._id}
                className="flex items-center gap-3 bg-olive-700/30 rounded px-4 py-2.5
                           border border-olive-600/20 hover:border-olive-500/40 transition-colors"
              >
                <span
                  className={`font-mono font-bold w-16 text-right shrink-0 ${entry.amount > 0 ? 'text-green-400' : 'text-red-400'
                    }`}
                >
                  {entry.amount > 0 ? '+' : ''}{entry.amount} XP
                </span>
                <span className="flex-1 text-sm text-gray-200">{entry.reason}</span>
                <span className="text-xs text-olive-400 font-mono shrink-0">
                  {formatTime(entry.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
