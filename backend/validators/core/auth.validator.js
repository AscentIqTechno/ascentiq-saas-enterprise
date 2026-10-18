import { z } from 'zod';

const emailSchema = z.string().trim().toLowerCase().email('Invalid email address').max(120);
const passwordSchema = z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password too long');
const nameSchema = z.string().trim().min(2, 'Name must be at least 2 characters').max(80);

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  organization: z.string().trim().min(2).max(100).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'Refresh token required'),
});

export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  phone: z.string().trim().max(20).optional(),
  avatar: z.string().url().optional().or(z.literal('')),
  locale: z.string().max(10).optional(),
  timezone: z.string().max(50).optional(),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Current password required'),
  newPassword: passwordSchema,
});
