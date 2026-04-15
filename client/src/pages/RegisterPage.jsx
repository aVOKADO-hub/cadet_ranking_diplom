import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../store/authSlice';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', callsign: '', email: '', password: '', unit: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(registerUser(form));
    if (registerUser.fulfilled.match(res)) {
      toast.success('Акаунт створено!');
      navigate('/');
    } else {
      toast.error(res.payload);
    }
  };

  const fields = [
    { key: 'name',     label: 'Повне ім\'я',  type: 'text',     placeholder: 'Іван Петренко' },
    { key: 'callsign', label: 'Позивний',      type: 'text',     placeholder: 'FALCON-1' },
    { key: 'unit',     label: 'Взвод/Група',   type: 'text',     placeholder: '1-й взвод' },
    { key: 'email',    label: 'Email',          type: 'email',    placeholder: 'cadet@academy.ua' },
    { key: 'password', label: 'Пароль',         type: 'password', placeholder: 'Мін. 8 символів' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display text-5xl tracking-widest text-gold-400">CADET</h1>
          <p className="font-display text-5xl tracking-widest text-olive-300">RANK</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h2 className="font-mono text-gold-400 text-xs tracking-widest uppercase mb-2">Реєстрація</h2>
          {fields.map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label className="block text-xs font-mono text-olive-400 mb-1">{label}</label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-olive-700/60 border border-olive-600/50 rounded px-3 py-2
                           text-sm text-white font-body focus:outline-none focus:border-gold-500/60"
                required={key !== 'unit'}
              />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full mt-2 disabled:opacity-50">
            {loading ? 'Реєстрація...' : 'Зареєструватись'}
          </button>
          <p className="text-center text-xs text-olive-400 font-mono mt-2">
            Вже є акаунт?{' '}
            <Link to="/login" className="text-gold-400 hover:underline">Увійти</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
