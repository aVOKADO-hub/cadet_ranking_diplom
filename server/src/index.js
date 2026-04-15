import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db.js';

import authRoutes from './routes/auth.js';
import gamificationRoutes from './routes/gamification.js';
import taskRoutes from './routes/tasks.js';
import achievementRoutes from './routes/achievements.js';

// ── Connect DB ──────────────────────────────────────────────
connectDB();

// ── App ─────────────────────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ── Socket.io (real-time leaderboard) ───────────────────────
export const io = new SocketServer(httpServer, {
  cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST'] },
});

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);
  socket.on('disconnect', () => console.log(`🔌 Socket disconnected: ${socket.id}`));
});

// ── Middleware ───────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/achievements', achievementRoutes);

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// 404 fallback
app.use((_, res) => res.status(404).json({ success: false, message: 'Маршрут не знайдено' }));

// ── Start ────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () =>
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`)
);
