import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email().max(200),
  username: z.string().trim().min(1).max(60),
  password: z.string().min(1).max(200),
});

// Checks the shape of the site content before it is saved
export const contentSchema = z
  .object({
    font: z.string().max(40),
    profile: z.object({}).passthrough(),
    nav: z.array(z.object({ id: z.string().max(40), label: z.string().max(60) })).max(20),
    projects: z.array(z.object({}).passthrough()).max(50),
    services: z.array(z.object({}).passthrough()).max(20),
    skills: z.string().max(1000),
    contactText: z.string().max(2000),
    social: z.object({}).passthrough().optional(),
  })
  .passthrough();
