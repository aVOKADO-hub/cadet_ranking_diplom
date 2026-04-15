import express from 'express';
import {
    getAchievements,
    getUserAchievements,
    createAchievement,
    awardAchievement,
} from '../controllers/achievementController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getAchievements);
router.get('/user/:userId', getUserAchievements);
router.post('/', authorize('admin'), createAchievement);
router.post('/:id/award', authorize('officer', 'admin'), awardAchievement);

export default router;
