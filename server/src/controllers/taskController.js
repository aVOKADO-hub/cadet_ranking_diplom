import Task from '../models/Task.js';
import User from '../models/User.js';
import XpLog from '../models/XpLog.js';
import { io } from '../index.js';

// GET /api/tasks?status=&category=&assignedTo=
export const getTasks = async (req, res) => {
  try {
    const { status, category, assignedTo } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (assignedTo) query.assignedTo = assignedTo;

    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name callsign')
      .populate('assignedTo', 'name callsign');

    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/tasks  (officer, admin)
export const createTask = async (req, res) => {
  try {
    const { title, description, xpReward, category, deadline } = req.body;
    if (!title || xpReward === undefined) {
      return res.status(400).json({ success: false, message: 'title та xpReward обовʼязкові' });
    }

    const task = await Task.create({
      title,
      description,
      xpReward: Number(xpReward),
      category: category || 'other',
      deadline: deadline || null,
      createdBy: req.user._id,
    });

    const populated = await task.populate('createdBy', 'name callsign');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/tasks/:id/assign  (cadet takes task)
export const assignTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Завдання не знайдено' });
    if (task.status !== 'open') {
      return res.status(400).json({ success: false, message: 'Завдання вже зайняте' });
    }

    task.assignedTo = req.user._id;
    task.status = 'in_progress';
    await task.save();

    const populated = await task.populate([
      { path: 'createdBy', select: 'name callsign' },
      { path: 'assignedTo', select: 'name callsign' },
    ]);
    res.json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/tasks/:id/submit  (cadet submits for review)
export const submitTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Завдання не знайдено' });
    if (task.status !== 'in_progress') {
      return res.status(400).json({ success: false, message: 'Завдання не в процесі' });
    }
    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Це не ваше завдання' });
    }

    task.status = 'pending_review';
    await task.save();

    const populated = await task.populate([
      { path: 'createdBy', select: 'name callsign' },
      { path: 'assignedTo', select: 'name callsign' },
    ]);
    res.json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/tasks/:id/approve  (officer/admin approves + awards XP)
export const approveTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Завдання не знайдено' });
    if (task.status !== 'pending_review') {
      return res.status(400).json({ success: false, message: 'Завдання не на перевірці' });
    }

    const cadet = await User.findById(task.assignedTo);
    if (!cadet) return res.status(404).json({ success: false, message: 'Курсанта не знайдено' });

    const prevLevel = cadet.level;
    cadet.xp += task.xpReward;
    await cadet.save();

    task.status = 'completed';
    task.completedAt = new Date();
    await task.save();

    await XpLog.create({
      user: cadet._id,
      amount: task.xpReward,
      reason: `Завдання: ${task.title}`,
      type: 'task',
      grantedBy: req.user._id,
      relatedTask: task._id,
    });

    // Real-time update
    io.emit('leaderboard-update');

    const populated = await task.populate([
      { path: 'createdBy', select: 'name callsign' },
      { path: 'assignedTo', select: 'name callsign' },
    ]);

    res.json({
      success: true,
      data: populated,
      levelUp: cadet.level > prevLevel,
      prevLevel,
      newLevel: cadet.level,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/tasks/:id/reject  (officer/admin rejects)
export const rejectTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Завдання не знайдено' });
    if (task.status !== 'pending_review') {
      return res.status(400).json({ success: false, message: 'Завдання не на перевірці' });
    }

    task.status = 'in_progress';
    await task.save();

    const populated = await task.populate([
      { path: 'createdBy', select: 'name callsign' },
      { path: 'assignedTo', select: 'name callsign' },
    ]);
    res.json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
