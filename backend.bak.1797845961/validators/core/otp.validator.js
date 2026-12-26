import { z } from 'zod';
import { ALL_OTP_PURPOSES } from '../../config/constants.js';

const purposeSchema = z.enum(ALL_OTP_PURPOSES);

export const sendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email().optional(),
  phone: z.string().trim().min(6).max(20).optional(),
  purpose: purposeSchema,
  name: z.string().trim().min(2).max(80).optional(),
}).refine((d) => d.email || d.phone, {
  message: 'Either email or phone is required',
  path: ['email'],
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email().optional(),
  phone: z.string().trim().min(6).max(20).optional(),
  purpose: purposeSchema,
  code: z.string().trim().min(4).max(10),
}).refine((d) => d.email || d.phone, {
  message: 'Either email or phone is required',
  path: ['email'],
});
