import crypto from 'node:crypto';
import { prisma } from './db.js';

export const SESSION_DAYS = 7;

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Creates a session and returns the secret token that goes in the cookie.
// Only a hash of the token is stored in the database.
export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
    },
  });
  return token;
}

export const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  path: '/',
});

// Only lets a request through if it has a valid, unexpired session
export async function requireAuth(req, res, next) {
  const token = req.cookies?.sid;
  if (!token) return res.status(401).json({ error: 'Log in first.' });

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) {
    return res.status(401).json({ error: 'Your session has ended. Log in again.' });
  }
  req.user = session.user;
  next();
}

export function audit(action, userId, ip) {
  return prisma.auditLog
    .create({ data: { action, userId: userId ?? null, ip: ip ?? null } })
    .catch(() => {});
}
