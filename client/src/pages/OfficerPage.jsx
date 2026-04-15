import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

export default function OfficerPage() {
  const [cadets, setCadets] = useState([]);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [type, setType] = useState('manual');
  const [loading, setLoading] = useState(false);

  // Task creation form
  const [showCreate, setShowCreate] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '', description: '', xpReward: '', category: 'other', deadline: '',
  });

  const fetchCadets = async () => {
    try {
      const { data } = await api.get('/gamification/cadets');
      setCadets(data.data || []);
    } catch { setCadets([]); }
  };

  const fetchPendingTasks = async () => {
    try {
      const { data } = await api.get('/tasks?status=pending_review');
      setPendingTasks(data.data || []);
    } catch { setPendingTasks([]); }
  };

  useEffect(() => {
    fetchCadets();
    fetchPendingTasks();
  }, []);

  const handleGrant = async () => {
    if (!selectedId || !amount || !reason) {
      toast.error('Заповніть усі поля');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/gamification/grant-xp', {
        userId: selectedId,
        amount: Number(amount),
        reason,
        type,
      });
      toast.success(
        data.levelUp
          ? `⬆️ Рівень підвищено! ${data.prevLevel} → ${data.newLevel}`
          : `✅ Нараховано ${amount} XP`
      );
      setAmount(''); setReason('');
      fetchCadets();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (taskId) => {
    try {
      const { data } = await api.put(`/tasks/${taskId}/approve`);
      toast.success(
        data.levelUp
          ? `⬆️ Підтверджено + Рівень підвищено! ${data.prevLevel} → ${data.newLevel}`
          : '✅ Завдання підтверджено, XP нараховано'
      );
      fetchPendingTasks();
      fetchCadets();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    }
  };

  const handleReject = async (taskId) => {
    try {
      await api.put(`/tasks/${taskId}/reject`);
      toast.success('Завдання відхилено, повернено курсанту');
      fetchPendingTasks();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !newTask.xpReward) {
      toast.error('Вкажіть назву та XP');
      return;
    }
    try {
      await api.post('/tasks', {
        ...newTask,
        xpReward: Number(newTask.xpReward),
        deadline: newTask.deadline || null,
      });
      toast.success('Завдання створено!');
      setNewTask({ title: '', description: '', xpReward: '', category: 'other', deadline: '' });
      setShowCreate(false);
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <p className="font-mono text-olive-400 text-sm tracking-widest uppercase">Панель</p>
        <h2 className="font-display text-4xl tracking-widest text-white">ОФІЦЕРА</h2>
      </div>

      {/* Grant XP */}
      <div className="card p-6 mb-6">
        <h3 className="font-mono text-gold-400 text-xs tracking-widest uppercase mb-4">
          Нарахування / Штраф XP
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-mono text-olive-400 mb-1">Курсант</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            >
              <option value="">-- Оберіть --</option>
              {cadets.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.callsign} · {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-olive-400 mb-1">
              Кількість XP (від'ємне = штраф)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="напр. 50 або -20"
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-mono text-olive-400 mb-1">Причина</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="напр. Відмінне виконання завдання"
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-olive-400 mb-1">Тип</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            >
              <option value="manual">Вручну</option>
              <option value="task">Завдання</option>
              <option value="achievement">Досягнення</option>
              <option value="penalty">Штраф</option>
            </select>
          </div>
        </div>

        <button
          onClick={handleGrant}
          disabled={loading}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Збереження...' : 'Нарахувати XP'}
        </button>
      </div>

      {/* Create Task */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-mono text-gold-400 text-xs tracking-widest uppercase">
            Створення завдання
          </h3>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="text-xs font-mono text-olive-300 hover:text-gold-400 transition-colors"
          >
            {showCreate ? '▴ Згорнути' : '▾ Розгорнути'}
          </button>
        </div>
        {showCreate && (
          <div className="space-y-3">
            <input
              type="text"
              value={newTask.title}
              onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
              placeholder="Назва завдання"
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            />
            <input
              type="text"
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              placeholder="Опис (необов'язково)"
              className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                         text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                value={newTask.xpReward}
                onChange={(e) => setNewTask({ ...newTask, xpReward: e.target.value })}
                placeholder="XP нагорода"
                className="bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                           text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
              />
              <select
                value={newTask.category}
                onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                className="bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                           text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
              >
                <option value="academic">Навчання</option>
                <option value="physical">Фізична</option>
                <option value="tactical">Тактика</option>
                <option value="leadership">Лідерство</option>
                <option value="other">Інше</option>
              </select>
              <input
                type="date"
                value={newTask.deadline}
                onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                className="bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                           text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
              />
            </div>
            <button onClick={handleCreateTask} className="btn-primary">
              Створити завдання
            </button>
          </div>
        )}
      </div>

      {/* Pending Review Tasks */}
      {pendingTasks.length > 0 && (
        <div className="card p-6 mb-6">
          <h3 className="font-mono text-gold-400 text-xs tracking-widest uppercase mb-4">
            Завдання на перевірці ({pendingTasks.length})
          </h3>
          <div className="space-y-3">
            {pendingTasks.map((t) => (
              <div
                key={t._id}
                className="flex items-center gap-4 bg-olive-700/30 rounded-lg px-4 py-3
                           border border-olive-600/30"
              >
                <div className="flex-1">
                  <p className="text-sm text-white font-medium">{t.title}</p>
                  <p className="text-xs text-olive-400 mt-0.5">
                    👤 {t.assignedTo?.callsign || '?'} · +{t.xpReward} XP
                  </p>
                </div>
                <button
                  onClick={() => handleApprove(t._id)}
                  className="text-xs font-mono bg-green-500/20 text-green-400 border border-green-500/40
                             rounded px-3 py-1.5 hover:bg-green-500/30 transition-colors"
                >
                  ✓ Підтвердити
                </button>
                <button
                  onClick={() => handleReject(t._id)}
                  className="text-xs font-mono bg-red-500/20 text-red-400 border border-red-500/40
                             rounded px-3 py-1.5 hover:bg-red-500/30 transition-colors"
                >
                  ✕ Відхилити
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cadets table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-olive-600/40">
          <p className="font-mono text-xs text-olive-400 tracking-widest uppercase">Список курсантів</p>
        </div>
        <table className="w-full text-sm">
          <tbody>
            {cadets.map((c) => (
              <tr key={c._id} className="border-b border-olive-700/30 hover:bg-olive-700/20 transition-colors">
                <td className="px-5 py-3">
                  <p className="font-mono text-gold-400 text-xs">{c.callsign}</p>
                  <p className="text-white">{c.name}</p>
                </td>
                <td className="px-5 py-3 text-olive-300 text-xs">{c.unit}</td>
                <td className="px-5 py-3 text-right font-mono font-bold text-white">
                  {c.xp?.toLocaleString()} XP
                </td>
                <td className="px-5 py-3 text-right">
                  <span className="rank-badge">Рів. {c.level}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
