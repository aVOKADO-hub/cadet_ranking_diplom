import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CATEGORY_LABELS = {
  academic: { label: 'Навчання', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30' },
  physical: { label: 'Фізична', color: 'text-green-400 bg-green-400/10 border-green-400/30' },
  tactical: { label: 'Тактика', color: 'text-orange-400 bg-orange-400/10 border-orange-400/30' },
  leadership: { label: 'Лідерство', color: 'text-purple-400 bg-purple-400/10 border-purple-400/30' },
  other: { label: 'Інше', color: 'text-gray-400 bg-gray-400/10 border-gray-400/30' },
};

const COLUMNS = [
  { key: 'open', label: 'Доступні', color: 'text-olive-300' },
  { key: 'in_progress', label: 'В процесі', color: 'text-yellow-400' },
  { key: 'pending_review', label: 'На перевірці', color: 'text-blue-400' },
  { key: 'completed', label: 'Виконано', color: 'text-green-400' },
];

export default function TasksPage() {
  const { user } = useSelector((s) => s.auth);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAssign = async (taskId) => {
    try {
      await api.put(`/tasks/${taskId}/assign`);
      toast.success('Завдання взято!');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    }
  };

  const handleSubmit = async (taskId) => {
    try {
      await api.put(`/tasks/${taskId}/submit`);
      toast.success('Відправлено на перевірку!');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Помилка');
    }
  };

  const formatDeadline = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' });
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-olive-400 font-mono text-sm animate-pulse">
        Завантаження...
      </div>
    );
  }

  return (
    <div className="p-6 overflow-auto">
      <div className="mb-6">
        <p className="font-mono text-olive-400 text-sm tracking-widest uppercase">Бойові</p>
        <h2 className="font-display text-4xl tracking-widest text-white">ЗАВДАННЯ</h2>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 min-h-96">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <div key={col.key} className="flex flex-col gap-3">
              <div className="flex items-center justify-between mb-1">
                <p className={`font-mono text-xs tracking-widest uppercase ${col.color}`}>
                  {col.label}
                </p>
                <span className="text-xs font-mono text-olive-500 bg-olive-700/50 rounded px-1.5 py-0.5">
                  {colTasks.length}
                </span>
              </div>

              {colTasks.map((task) => {
                const cat = CATEGORY_LABELS[task.category] || CATEGORY_LABELS.other;
                const isMyTask = String(task.assignedTo?._id || task.assignedTo) === String(user?._id);
                return (
                  <div
                    key={task._id}
                    className="card p-3 hover:border-olive-500/60 transition-all
                               hover:translate-y-[-1px] hover:shadow-lg hover:shadow-black/20"
                  >
                    <p className="text-sm text-white font-medium leading-snug mb-2">{task.title}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs border rounded px-2 py-0.5 ${cat.color}`}>
                        {cat.label}
                      </span>
                      <span className="text-xs font-mono font-bold text-gold-400">
                        +{task.xpReward} XP
                      </span>
                    </div>
                    {task.deadline && (
                      <p className="text-xs text-olive-500 font-mono mt-2">⏱ {formatDeadline(task.deadline)}</p>
                    )}
                    {task.assignedTo && (
                      <p className="text-xs text-olive-500 mt-1">
                        👤 {task.assignedTo.callsign || 'Призначений'}
                      </p>
                    )}

                    {/* Action buttons */}
                    {task.status === 'open' && user?.role === 'cadet' && (
                      <button
                        onClick={() => handleAssign(task._id)}
                        className="mt-2 w-full text-xs font-mono bg-olive-600/60 hover:bg-olive-500/60
                                   text-white rounded py-1.5 transition-colors border border-olive-500/40"
                      >
                        ▸ Взяти завдання
                      </button>
                    )}
                    {task.status === 'in_progress' && isMyTask && (
                      <button
                        onClick={() => handleSubmit(task._id)}
                        className="mt-2 w-full text-xs font-mono bg-gold-500/20 hover:bg-gold-500/30
                                   text-gold-400 rounded py-1.5 transition-colors border border-gold-500/40"
                      >
                        ✓ Відправити на перевірку
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
