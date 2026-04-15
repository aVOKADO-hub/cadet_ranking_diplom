import { useState, useEffect } from 'react';
import api from '../api/axios';

const MEDAL = { 1: '🥇', 2: '🥈', 3: '🥉' };

export default function LeaderboardPage() {
  const [period, setPeriod] = useState('all');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async (p) => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/gamification/leaderboard?period=${p}`);
      // Normalize: aggregation returns plain objects, direct query returns mongoose docs
      const normalized = (res.data || []).map((u, i) => ({
        _id: u._id,
        callsign: u.callsign,
        name: u.name,
        unit: u.unit,
        xp: u.xp,
        level: u.level,
        rank: u.rank ?? i + 1,
        periodXp: u.periodXp,
      }));
      setData(normalized);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(period);
  }, [period]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="font-mono text-olive-400 text-sm tracking-widest uppercase">Загальний</p>
          <h2 className="font-display text-4xl tracking-widest text-white">РЕЙТИНГ</h2>
        </div>
        <div className="flex gap-2">
          {['all', 'month', 'semester'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded text-xs font-mono transition-all ${period === p
                  ? 'bg-gold-500 text-olive-900 font-bold'
                  : 'bg-olive-700/50 text-olive-300 hover:bg-olive-700 border border-olive-600/40'
                }`}
            >
              {p === 'all' ? 'Весь час' : p === 'month' ? 'Місяць' : 'Семестр'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-olive-400 font-mono text-sm animate-pulse">
          Завантаження...
        </div>
      ) : data.length === 0 ? (
        <div className="text-center py-12 text-olive-500 font-mono text-sm">Дані відсутні</div>
      ) : (
        <>
          {/* Top 3 podium */}
          {data.length >= 3 && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[data[1], data[0], data[2]].map((u, i) => {
                if (!u) return null;
                const podiumRank = [2, 1, 3][i];
                return (
                  <div
                    key={u._id || u.callsign}
                    className={`card p-4 text-center transition-all ${podiumRank === 1
                        ? 'border-gold-500/60 bg-gold-500/5 ring-1 ring-gold-500/20'
                        : 'border-olive-600/30'
                      }`}
                    style={{ marginTop: podiumRank === 1 ? 0 : podiumRank === 2 ? '16px' : '32px' }}
                  >
                    <p className="text-3xl mb-1">{MEDAL[podiumRank]}</p>
                    <p className="font-mono text-gold-400 font-bold text-sm">{u.callsign}</p>
                    <p className="text-xs text-olive-300 mt-0.5 truncate">{u.name}</p>
                    <p className="font-display text-2xl text-white mt-2">{(u.xp ?? 0).toLocaleString()}</p>
                    <p className="text-xs text-olive-400 font-mono">XP · Рів. {u.level}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full table */}
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-olive-600/40">
                  <th className="px-4 py-3 text-left font-mono text-xs text-olive-400 tracking-widest w-12">#</th>
                  <th className="px-4 py-3 text-left font-mono text-xs text-olive-400 tracking-widest">ПОЗИВНИЙ</th>
                  <th className="px-4 py-3 text-left font-mono text-xs text-olive-400 tracking-widest hidden md:table-cell">ВЗВОД</th>
                  <th className="px-4 py-3 text-right font-mono text-xs text-olive-400 tracking-widest">XP</th>
                  <th className="px-4 py-3 text-right font-mono text-xs text-olive-400 tracking-widest w-16">РІВ.</th>
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr
                    key={u._id || u.callsign}
                    className="border-b border-olive-700/30 hover:bg-olive-700/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-olive-400">
                      {MEDAL[u.rank] ?? u.rank}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-gold-400 text-xs">{u.callsign}</p>
                      <p className="text-white text-sm">{u.name}</p>
                    </td>
                    <td className="px-4 py-3 text-olive-300 hidden md:table-cell">{u.unit}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-white">
                      {(u.xp ?? 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="rank-badge">{u.level}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
