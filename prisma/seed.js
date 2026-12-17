import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

// Creates or updates the one admin account from .env.
// Run it again after changing ADMIN_PASSWORD to update the password.
const prisma = new PrismaClient();
const { ADMIN_EMAIL, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

if (!ADMIN_EMAIL || !ADMIN_USERNAME || !ADMIN_PASSWORD) {
  console.error('Set ADMIN_EMAIL, ADMIN_USERNAME, and ADMIN_PASSWORD in .env first.');
  process.exit(1);
}

const email = ADMIN_EMAIL.trim().toLowerCase();
const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

await prisma.user.upsert({
  where: { email },
  update: { username: ADMIN_USERNAME.trim(), passwordHash, failedAttempts: 0, lockedUntil: null },
  create: { email, username: ADMIN_USERNAME.trim(), passwordHash },
});

console.log('Admin account is ready.');
await prisma.$disconnect();
