import { z } from 'zod';
import { CMS_LOCALES } from '../../config/constants.js';

const sectionSchema = z.object({
  key: z.string().trim().min(1).max(60),
  label: z.string().trim().max(80).optional().default(''),
  type: z.string().trim().max(40).optional().default('content'),
  visible: z.boolean().optional().default(true),
  sortOrder: z.number().optional().default(0),
  data: z.record(z.any()).optional().default({}),
});

export const updateDraftSchema = z.object({
  locale: z.enum(CMS_LOCALES).optional().default('en'),
  patch: z.record(z.any()),
  sections: z.array(sectionSchema).optional(),
  seo: z
    .object({
      title: z.string().max(120).optional(),
      description: z.string().max(300).optional(),
      keywords: z.array(z.string()).optional(),
      ogImage: z.string().optional(),
      ogTitle: z.string().optional(),
      ogDescription: z.string().optional(),
      twitterCard: z.string().optional(),
      canonical: z.string().optional(),
      robots: z.string().optional(),
    })
    .optional(),
});

export const publishSchema = z.object({
  locale: z.enum(CMS_LOCALES).optional().default('en'),
  message: z.string().trim().max(200).optional().default(''),
});

export const revertSchema = z.object({
  version: z.number().int().positive(),
  locale: z.enum(CMS_LOCALES).optional().default('en'),
});
