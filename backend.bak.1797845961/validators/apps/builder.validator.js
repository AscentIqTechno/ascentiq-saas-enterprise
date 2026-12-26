import { z } from 'zod';

const themeColorsSchema = z.object({
  primary: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
  secondary: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
  background: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
  text: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
  textMuted: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
  border: z.string().regex(/^#[0-9A-Fa-f]{3,6}$/).optional(),
}).optional();

const themeFontsSchema = z.object({
  heading: z.string().max(80).optional(),
  body: z.string().max(80).optional(),
}).optional();

const themeSchema = z.object({
  colors: themeColorsSchema,
  fonts: themeFontsSchema,
  radius: z.string().max(20).optional(),
  spacing: z.enum(['compact', 'normal', 'relaxed']).optional(),
  mode: z.enum(['light', 'dark', 'auto']).optional(),
});

const sectionSchema = z.object({
  key: z.string().min(1).max(40),
  data: z.record(z.any()).optional().default({}),
});

export const createSiteSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(300).optional(),
  designTemplate: z.string().trim().min(1).max(60).optional(),
  framework: z.enum(['react-vite', 'next-app']).optional(),
});

export const updateSiteSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(300).optional(),
  designTemplate: z.string().trim().max(60).optional(),
  framework: z.enum(['react-vite', 'next-app']).optional(),
  theme: themeSchema.optional(),
  sections: z.array(sectionSchema).optional(),
  content: z.record(z.any()).optional(),
  isPublic: z.boolean().optional(),
});

export const updateThemeSchema = z.object({
  theme: themeSchema,
});

export const generateSchema = z.object({
  changelog: z.string().trim().max(200).optional(),
});
