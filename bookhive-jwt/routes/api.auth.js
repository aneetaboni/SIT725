import { Router } from 'express';
import { validators, signup, login, refresh, logout } from '../controllers/auth.controller.js';
import { rateLimit } from 'express-rate-limit';

const r = Router();
const limiter = rateLimit({ windowMs: Number(process.env.RATE_WINDOW_MS||60000), max: Number(process.env.RATE_MAX||100) });
r.use(limiter);

r.post('/signup', validators.signup, signup);
r.post('/login', validators.login, login);
r.post('/refresh', refresh);
r.post('/logout', logout);

export default r;
