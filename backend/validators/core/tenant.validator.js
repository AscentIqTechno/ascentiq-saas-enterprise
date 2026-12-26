import { z } from 'zod';
import { ALL_TENANT_ROLES, ALL_APP_SLUGS } from '../../config/constants.js';

export const createTenantSchema = z.object({
  name: z.string().trim().min(2, 'Tenant name required').max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, or dashes')
    .min(2)
    .max(60)
    .optional(),
});

export const inviteStaffSchema = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
  name: z.string().trim().min(2).max(80).optional(),
  role: z.enum(ALL_TENANT_ROLES).default('tenant_staff'),
  appSlugs: z.array(z.string().trim().min(1)).optional().default([]),
});

export const activateAppSchema = z.object({
  appSlug: z.enum(ALL_APP_SLUGS),
  planSlug: z.string().trim().min(1).optional(),
});

export const updateBrandingSchema = z.object({
  logoUrl: z.string().url().optional().or(z.literal('')),
  primaryColor: z
    .string()
    .regex(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Must be a hex color')
    .optional(),
  font: z.string().max(50).optional(),
});
