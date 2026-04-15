# 🎖️ CadetRank — Система рейтингування курсантів

> Дипломний проект. Стек: **MERN** (MongoDB · Express · React · Node.js)

---

## 🚀 Швидкий старт

### Передумови
- Node.js 18+
- MongoDB Atlas або локальний MongoDB

### Backend
```bash
cd server
cp .env.example .env       # заповни MONGODB_URI та JWT_SECRET
npm install
npm run dev                # http://localhost:5000
```

### Frontend
```bash
cd client
npm install
npm run dev                # http://localhost:5173
```

---

## 📁 Структура проекту

```
cadet-rank-system/
├── server/
│   └── src/
│       ├── config/       — підключення до БД
│       ├── models/       — User, Task, Achievement, XpLog
│       ├── controllers/  — бізнес-логіка
│       ├── routes/       — API маршрути
│       ├── middleware/   — auth, authorize
│       └── index.js      — точка входу + Socket.io
│
└── client/
    └── src/
        ├── api/          — axios інстанс із JWT
        ├── store/        — Redux Toolkit (authSlice)
        ├── components/
        │   └── common/   — Layout, XpBar
        └── pages/        — Dashboard, Leaderboard, Tasks, Officer, Login, Register
```

---

## 🎮 Ігрові механіки

| Рівень | Назва                | XP від  |
|--------|----------------------|---------|
| 1      | Рекрут               | 0       |
| 2      | Курсант              | 100     |
| 3      | Єфрейтор             | 300     |
| 4      | Молодший сержант     | 600     |
| 5      | Сержант              | 1 000   |
| 6      | Старший сержант      | 1 500   |
| 7      | Штаб-сержант         | 2 200   |
| 8      | Молодший лейтенант   | 3 000   |
| 9      | Лейтенант            | 4 000   |
| 10     | Старший лейтенант    | 5 500   |
| 11     | Капітан              | 7 500   |

---

## 🔌 API Ендпоінти

| Метод | Шлях                              | Роль              | Опис                        |
|-------|-----------------------------------|-------------------|-----------------------------|
| POST  | /api/auth/register                | Public            | Реєстрація                  |
| POST  | /api/auth/login                   | Public            | Логін, повертає JWT          |
| GET   | /api/auth/me                      | Authenticated     | Поточний користувач         |
| POST  | /api/gamification/grant-xp        | Officer / Admin   | Нарахування / штраф XP      |
| GET   | /api/gamification/leaderboard     | Authenticated     | Таблиця лідерів             |
| GET   | /api/gamification/xp-log/:userId  | Authenticated     | Журнал XP користувача       |

---

## 📋 Наступні кроки (Етапи 3-5)

- [ ] Tasks API (CRUD + статуси)
- [ ] Achievements API (видача бейджів)
- [ ] Socket.io — real-time leaderboard
- [ ] React Confetti при підвищенні рівня
- [ ] Unit-тести (Jest) для XP-алгоритму
