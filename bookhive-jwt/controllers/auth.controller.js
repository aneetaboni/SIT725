import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { signAccess, signRefresh, verifyRefresh } from '../utils/jwt.js';

export const validators = {
  signup: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
  ],
  login: [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ]
};

export async function signup(req, res) {
  const v = validationResult(req);
  if (!v.isEmpty()) {
    return res.status(422).json({ errors: v.array().map(e => ({ param: e.param, msg: e.msg })) });
  }

  const { name, email, password } = req.body;

  // Duplicate by email OR username
  const existing = await User.findOne({ $or: [{ email }, { name }] }).lean();
  if (existing) {
    const field = existing.email === email ? 'email' : 'name';
    const msg = field === 'email' ? 'Email already registered' : 'Username already taken';
    return res.status(422).json({ errors: [{ param: field, msg }] });
  }

  const hash = await bcrypt.hash(password, 10);

  let role = 'user';
  const count = await User.countDocuments();
  if (count === 0) role = 'admin';

  try {
    const user = await User.create({ name, email, passwordHash: hash, role });
    const access = signAccess({ id: user.id, role: user.role, name: user.name });
    const refresh = signRefresh({ id: user.id });
    user.refreshTokens.push({ token: refresh, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
    await user.save();
    return res.json({
      accessToken: access,
      refreshToken: refresh,
      user: { id: user.id, name: user.name, role: user.role, email: user.email }
    });
  } catch (e) {
    // If you later add unique indexes, this keeps responses consistent
    if (e?.code === 11000) {
      const field = e?.keyPattern?.email ? 'email' : 'name';
      const msg = field === 'email' ? 'Email already registered' : 'Username already taken';
      return res.status(422).json({ errors: [{ param: field, msg }] });
    }
    throw e;
  }
}

export async function login(req, res) {
  const v = validationResult(req);
  if (!v.isEmpty()) {
    return res.status(422).json({ errors: v.array().map(e => ({ param: e.param, msg: e.msg })) });
  }

  const { email, password, role } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  if (role && user.role !== role) {
    return res.status(403).json({ error: `Not a ${role} account` });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const access = signAccess({ id: user.id, role: user.role, name: user.name });
  const refresh = signRefresh({ id: user.id });
  user.refreshTokens.push({ token: refresh, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) });
  await user.save();

  return res.json({
    accessToken: access,
    refreshToken: refresh,
    user: { id: user.id, name: user.name, role: user.role, email: user.email }
  });
}

export async function refresh(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refreshToken' });
  const payload = verifyRefresh(refreshToken);
  const user = await User.findById(payload.id);
  if (!user) return res.status(401).json({ error: 'Invalid refresh token' });
  const found = user.refreshTokens.find(rt => rt.token === refreshToken);
  if (!found) return res.status(401).json({ error: 'Refresh token revoked' });
  const access = signAccess({ id: user.id, role: user.role, name: user.name });
  res.json({ accessToken: access });
}

export async function logout(req, res) {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refreshToken' });
  try {
    const payload = verifyRefresh(refreshToken);
    const user = await User.findById(payload.id);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== refreshToken);
      await user.save();
    }
  } catch {}
  res.json({ ok: true });
}
