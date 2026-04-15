import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, callsign, email, password, unit } = req.body;

    const existing = await User.findOne({ $or: [{ email }, { callsign }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email або позивний вже зайняті' });
    }

    const user = await User.create({ name, callsign, email, password, unit });
    const token = signToken(user._id);

    res.status(201).json({ success: true, token, user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Вкажіть email та пароль' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Невірний email або пароль' });
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user: user.toPublic() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/auth/me
export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user.toPublic() });
};
