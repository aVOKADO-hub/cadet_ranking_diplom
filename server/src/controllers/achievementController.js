import Achievement from '../models/Achievement.js';
import User from '../models/User.js';
import XpLog from '../models/XpLog.js';
import { io } from '../index.js';

// GET /api/achievements
export const getAchievements = async (req, res) => {
    try {
        const achievements = await Achievement.find()
            .populate('awardedTo.user', 'name callsign')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: achievements });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/achievements/user/:userId
export const getUserAchievements = async (req, res) => {
    try {
        const achievements = await Achievement.find({
            'awardedTo.user': req.params.userId,
        }).select('name description icon category xpBonus');
        res.json({ success: true, data: achievements });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/achievements  (admin)
export const createAchievement = async (req, res) => {
    try {
        const { name, description, icon, category, xpBonus, condition } = req.body;
        if (!name || !description) {
            return res.status(400).json({ success: false, message: 'name та description обовʼязкові' });
        }

        const achievement = await Achievement.create({
            name,
            description,
            icon: icon || '🏅',
            category: category || 'special',
            xpBonus: xpBonus || 0,
            condition: condition || '',
        });

        res.status(201).json({ success: true, data: achievement });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// POST /api/achievements/:id/award  (officer, admin)
// Body: { userId }
export const awardAchievement = async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ success: false, message: 'userId обовʼязковий' });
        }

        const achievement = await Achievement.findById(req.params.id);
        if (!achievement) return res.status(404).json({ success: false, message: 'Бейдж не знайдено' });

        const alreadyAwarded = achievement.awardedTo.some(
            (a) => String(a.user) === String(userId)
        );
        if (alreadyAwarded) {
            return res.status(400).json({ success: false, message: 'Курсант вже має цей бейдж' });
        }

        achievement.awardedTo.push({
            user: userId,
            awardedAt: new Date(),
            awardedBy: req.user._id,
        });
        await achievement.save();

        // Add achievement to user
        const user = await User.findById(userId);
        if (user) {
            if (!user.achievements.includes(achievement._id)) {
                user.achievements.push(achievement._id);
            }
            // Award XP bonus if any
            if (achievement.xpBonus > 0) {
                const prevLevel = user.level;
                user.xp += achievement.xpBonus;
                await user.save();

                await XpLog.create({
                    user: userId,
                    amount: achievement.xpBonus,
                    reason: `Бейдж: ${achievement.name}`,
                    type: 'achievement',
                    grantedBy: req.user._id,
                });

                io.emit('leaderboard-update');
            } else {
                await user.save();
            }
        }

        res.json({ success: true, data: achievement });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
