import { z } from 'zod';

const passwordSchema = z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password too long');

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid or missing token'),
  newPassword: passwordSchema,
});
