import express from 'express';
import { grantXp, getLeaderboard, getUserXpLog, getCadets, getDashboardStats } from '../controllers/gamificationController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/grant-xp', authorize('officer', 'admin'), grantXp);
router.get('/leaderboard', getLeaderboard);
router.get('/xp-log/:userId', getUserXpLog);
router.get('/cadets', authorize('officer', 'admin'), getCadets);
router.get('/stats/:userId', getDashboardStats);

export default router;

