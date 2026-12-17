import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { prisma } from '../db.js';
import { createSession, cookieOptions, hashToken, requireAuth, audit } from '../auth.js';
import { loginSchema } from '../schemas.js';

const router = express.Router();

// Used when no account matches, so a wrong email takes as long to check as a wrong password
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

router.post('/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please fill in your email, username, and password.' });
  }
  const { email, username, password } = parsed.data;
  const now = new Date();

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (user?.lockedUntil && user.lockedUntil > now) {
    return res.status(429).json({ error: 'Too many failed attempts. Try again later.' });
  }

  const passwordOk = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  const usernameOk = Boolean(user) && user.username === username;

  if (!user || !usernameOk || !passwordOk) {
    if (user) {
      const previous = user.lockedUntil && user.lockedUntil <= now ? 0 : user.failedAttempts;
      const attempts = previous + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedAttempts: attempts,
          lockedUntil: attempts >= MAX_FAILED ? new Date(now.getTime() + LOCK_MINUTES * 60 * 1000) : null,
        },
      });
    }
    await audit('login.failed', user?.id, req.ip);
    // One generic message, so nobody can tell which part was wrong
    return res.status(401).json({ error: 'Invalid email, username, or password.' });
  }

  await prisma.user.update({ where: { id: user.id }, data: { failedAttempts: 0, lockedUntil: null } });
  const token = await createSession(user.id);
  res.cookie('sid', token, cookieOptions());
  await audit('login.ok', user.id, req.ip);
  res.json({ user: { username: user.username } });
});

router.post('/logout', async (req, res) => {
  const token = req.cookies?.sid;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  res.clearCookie('sid', { path: '/' });
  res.json({ ok: true });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { username: req.user.username } });
});

export default router;
