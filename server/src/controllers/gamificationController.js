import User from '../models/User.js';
import XpLog from '../models/XpLog.js';
import Task from '../models/Task.js';
import Achievement from '../models/Achievement.js';
import { io } from '../index.js';

// POST /api/gamification/grant-xp
// Body: { userId, amount, reason, type, relatedTaskId? }
// Roles: officer, admin
export const grantXp = async (req, res) => {
  try {
    const { userId, amount, reason, type = 'manual', relatedTaskId } = req.body;
    if (!userId || amount === undefined || !reason) {
      return res.status(400).json({ success: false, message: 'userId, amount та reason обовʼязкові' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'Курсанта не знайдено' });

    const prevLevel = user.level;
    user.xp = Math.max(0, user.xp + Number(amount));
    await user.save(); // level auto-recalculates in pre-save

    await XpLog.create({
      user: userId,
      amount,
      reason,
      type,
      grantedBy: req.user._id,
      relatedTask: relatedTaskId ?? null,
    });

    io.emit('leaderboard-update');

    const pub = user.toPublic();
    res.json({
      success: true,
      user: pub,
      levelUp: user.level > prevLevel,
      prevLevel,
      newLevel: user.level,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/gamification/leaderboard?unit=&limit=50&period=all|month|semester
export const getLeaderboard = async (req, res) => {
  try {
    const { unit, limit = 50, period = 'all' } = req.query;
    const query = { role: 'cadet', isActive: true };
    if (unit) query.unit = unit;

    let users;

    if (period === 'all') {
      users = await User.find(query)
        .sort({ xp: -1 })
        .limit(Number(limit))
        .select('name callsign unit xp level avatar');
    } else {
      // Period-based: aggregate from XpLog
      const dateFilter = new Date();
      if (period === 'month') dateFilter.setMonth(dateFilter.getMonth() - 1);
      if (period === 'semester') dateFilter.setMonth(dateFilter.getMonth() - 6);

      const unitFilter = unit ? { $match: { unit } } : { $match: {} };

      users = await XpLog.aggregate([
        { $match: { createdAt: { $gte: dateFilter }, amount: { $gt: 0 } } },
        { $group: { _id: '$user', periodXp: { $sum: '$amount' } } },
        { $sort: { periodXp: -1 } },
        { $limit: Number(limit) },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'userInfo',
          },
        },
        { $unwind: '$userInfo' },
        { $match: { 'userInfo.role': 'cadet', 'userInfo.isActive': true, ...unitFilter.$match } },
        {
          $project: {
            _id: '$userInfo._id',
            name: '$userInfo.name',
            callsign: '$userInfo.callsign',
            unit: '$userInfo.unit',
            xp: '$userInfo.xp',
            level: '$userInfo.level',
            avatar: '$userInfo.avatar',
            periodXp: 1,
          },
        },
      ]);
    }

    const ranked = users.map((u, i) => ({ ...u, rank: i + 1 }));
    res.json({ success: true, data: ranked });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/gamification/xp-log/:userId
export const getUserXpLog = async (req, res) => {
  try {
    const logs = await XpLog.find({ user: req.params.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('grantedBy', 'name callsign')
      .populate('relatedTask', 'title');
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/gamification/cadets  — list cadets for officer panel
export const getCadets = async (req, res) => {
  try {
    const cadets = await User.find({ role: 'cadet', isActive: true })
      .sort({ xp: -1 })
      .select('name callsign unit xp level avatar');
    res.json({ success: true, data: cadets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/gamification/stats/:userId  — dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.params.userId;

    const completedTasks = await Task.countDocuments({
      assignedTo: userId,
      status: 'completed',
    });

    const achievements = await Achievement.countDocuments({
      'awardedTo.user': userId,
    });

    // Calculate rank
    const user = await User.findById(userId).select('xp');
    let rank = 1;
    if (user) {
      rank = await User.countDocuments({
        role: 'cadet',
        isActive: true,
        xp: { $gt: user.xp },
      }) + 1;
    }

    res.json({
      success: true,
      data: { completedTasks, achievements, rank },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
