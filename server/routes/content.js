import express from 'express';
import { prisma } from '../db.js';
import { requireAuth, audit } from '../auth.js';
import { contentSchema } from '../schemas.js';

const router = express.Router();

// Anyone can read the site content
router.get('/', async (req, res) => {
  const row = await prisma.siteContent.findUnique({ where: { id: 1 } });
  res.json({ content: row?.data ?? null });
});

// Only a logged-in admin can change it
router.put('/', requireAuth, async (req, res) => {
  const parsed = contentSchema.safeParse(req.body?.content);
  if (!parsed.success) {
    return res.status(400).json({ error: 'The changes could not be saved. Check the fields and try again.' });
  }
  await prisma.siteContent.upsert({
    where: { id: 1 },
    update: { data: parsed.data },
    create: { id: 1, data: parsed.data },
  });
  await audit('content.update', req.user.id, req.ip);
  res.json({ ok: true });
});

export default router;
