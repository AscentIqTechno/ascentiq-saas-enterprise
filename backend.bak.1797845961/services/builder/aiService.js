import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

let client = null;
function getClient() {
  if (!env.gemini.apiKey || env.gemini.apiKey === 'PASTE_YOUR_KEY_HERE') {
    throw new Error('GEMINI_API_KEY not configured in .env');
  }
  if (!client) {
    client = new OpenAI({
      apiKey: env.gemini.apiKey,
      baseURL: env.gemini.baseURL,
      timeout: 120000,
      maxRetries: 0,
    });
  }
  return client;
}

const SECTION_SPECS = {
  hero: { description: 'Big hero at top', dataFields: { title: 'headline', subtitle: 'sub text', ctaLabel: 'button', ctaHref: 'link' } },
  about: { description: 'About/story section', dataFields: { tagline: 'label', title: 'heading', paragraphs: 'array of strings', highlights: 'array of chips' } },
  services: { description: 'Service cards grid', dataFields: { title: 'heading', subtitle: 'sub', items: 'array of { icon, title, description }' } },
  features: { description: 'Feature cards grid', dataFields: { title: 'heading', subtitle: 'sub', items: 'array of { icon, title, description }' } },
  pricing: { description: 'Pricing plans', dataFields: { tagline: 'label', title: 'heading', plans: 'array of { name, price, period, description, features, popular }' } },
  faq: { description: 'FAQ accordion', dataFields: { tagline: 'label', title: 'heading', items: 'array of { q, a }' } },
  testimonials: { description: 'Customer quotes', dataFields: { title: 'heading', items: 'array of { text, author, role, initials }' } },
  gallery: { description: 'Image grid', dataFields: { title: 'heading', items: 'array of { image, caption }' } },
  team: { description: 'Team cards', dataFields: { tagline: 'label', title: 'heading', members: 'array of { name, role, bio, initials }' } },
  menu: { description: 'Restaurant menu', dataFields: { title: 'heading', categories: 'array of { name, items: [{ name, price, description }] }' } },
  hours: { description: 'Business hours', dataFields: { title: 'heading', items: 'array of { day, hours }' } },
  posts: { description: 'Blog posts', dataFields: { title: 'heading', items: 'array of { title, excerpt, date, category, image }' } },
  contact: { description: 'Contact section', dataFields: { title: 'heading', ctaText: 'sub text', details: 'object { email, phone, address }' } },
  cta: { description: 'CTA banner', dataFields: { title: 'heading', subtitle: 'sub', ctaLabel: 'button', ctaHref: 'link' } },
};

const VALID_SECTION_KEYS = Object.keys(SECTION_SPECS);

function buildSystemPrompt() {
  const sectionsHelp = Object.entries(SECTION_SPECS)
    .map(([key, spec]) => {
      const fields = Object.entries(spec.dataFields)
        .map(([f, d]) => `    - ${f}: ${d}`)
        .join('\n');
      return `  • "${key}" — ${spec.description}\n${fields}`;
    })
    .join('\n\n');

  return `You are a website content generator for AscentIQ Builder.

Given a business description, output a complete website spec as JSON.

## Available sections:
${sectionsHelp}

## Rules:
1. Pick 4-6 sections that fit. Order matters (first = top).
2. Common orders: Business: hero, about, services, testimonials, contact. SaaS: hero, features, pricing, faq, cta, contact. Restaurant: hero, menu, hours, gallery, contact.
3. ALWAYS end with "contact".
4. Use emojis for icon fields.
5. Colors must be valid hex (#RRGGBB).
6. Fonts: Inter, Poppins, Playfair Display, Roboto, Lora only.
7. Return ONLY valid JSON. No markdown, no code fences, no explanation.

## Required JSON shape:
{
  "name": "string",
  "slug": "kebab-case-string",
  "description": "string",
  "brand": { "name": "string", "tagline": "string" },
  "theme": {
    "colors": {
      "primary": "#RRGGBB",
      "secondary": "#RRGGBB",
      "background": "#RRGGBB",
      "text": "#RRGGBB",
      "textMuted": "#RRGGBB",
      "border": "#RRGGBB"
    },
    "fonts": { "heading": "string", "body": "string" },
    "radius": "12px"
  },
  "sections": [
    { "key": "hero", "data": { "title": "...", "subtitle": "...", "ctaLabel": "...", "ctaHref": "#" } }
  ]
}`;
}

/**
 * Extract JSON from a text response.
 * Handles: raw JSON, JSON inside ```json fences, JSON with preamble text.
 */
function extractJson(text) {
  if (!text) throw new Error('Empty AI response');

  let cleaned = String(text).trim();

  // Remove markdown code fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {}

  // Find first { and last } and try that
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const slice = cleaned.slice(start, end + 1);
    try {
      return JSON.parse(slice);
    } catch (err) {
      throw new Error(`Invalid JSON: ${err.message}`);
    }
  }

  throw new Error('No JSON found in response');
}

/**
 * Retry wrapper for Gemini.
 */
async function callAIWithRetry(ai, payload, maxAttempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      logger.info(`Gemini attempt ${attempt}/${maxAttempts}...`);
      const response = await ai.chat.completions.create(payload);
      logger.info(`Gemini attempt ${attempt} succeeded`);
      return response;
    } catch (err) {
      lastError = err;
      const status = err?.status || err?.response?.status;
      const msg = err?.message || '';
      const body = err?.response?.data ? JSON.stringify(err.response.data).slice(0, 300) : '';
      logger.warn(`Gemini attempt ${attempt} failed: status=${status} msg="${msg.slice(0, 150)}" body="${body}"`);

      const retryable =
        status === 429 || status === 503 || status === 500 || status === 502 || status === 504 ||
        msg.includes('timeout') || msg.includes('ECONNRESET') ||
        msg.includes('no body') || msg.includes('rate') || msg.includes('overload');

      if (!retryable || attempt === maxAttempts) throw err;

      // Longer backoff: 5s, 15s, 30s
      const delays = [5000, 15000, 30000];
      const delay = delays[attempt - 1] || 30000;
      logger.info(`Waiting ${delay / 1000}s before retry...`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}

export async function generateSiteSpec(prompt) {
  const ai = getClient();
  logger.info(`Gemini generating spec from: "${prompt.slice(0, 60)}..."`);

  const start = Date.now();

  // ⚠️ NOTE: We REMOVED response_format: json_object — Gemini's
  // OpenAI-compatible endpoint silently fails on large JSON outputs.
  const response = await callAIWithRetry(ai, {
    model: env.gemini.model,
    messages: [
      { role: 'system', content: buildSystemPrompt() },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 8000,
  });

  const raw = response.choices[0].message.content;
  logger.info(`Gemini responded in ${Date.now() - start}ms (${raw.length} chars)`);

  const spec = extractJson(raw);

  if (!spec.sections || !Array.isArray(spec.sections)) throw new Error('AI returned no sections');
  spec.sections = spec.sections.filter((s) => s && VALID_SECTION_KEYS.includes(s.key));
  if (spec.sections.length === 0) throw new Error('AI generated no valid sections');

  if (!spec.sections.some((s) => s.key === 'contact')) {
    spec.sections.push({
      key: 'contact',
      data: { title: 'Get in Touch', ctaText: 'We would love to hear from you.', details: { email: 'hello@example.com' } },
    });
  }

  if (!spec.slug) {
    spec.slug = String(spec.name || 'site').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  }

  spec.theme = spec.theme || {};
  spec.theme.colors = spec.theme.colors || {};
  spec.theme.colors.primary = spec.theme.colors.primary || '#10D9A0';
  spec.theme.colors.secondary = spec.theme.colors.secondary || '#0D1421';
  spec.theme.colors.background = spec.theme.colors.background || '#FFFFFF';
  spec.theme.colors.text = spec.theme.colors.text || '#0D1421';
  spec.theme.colors.textMuted = spec.theme.colors.textMuted || '#64748B';
  spec.theme.colors.border = spec.theme.colors.border || '#E5E7EB';
  spec.theme.fonts = spec.theme.fonts || { heading: 'Poppins, sans-serif', body: 'Inter, sans-serif' };
  spec.theme.radius = spec.theme.radius || '12px';

  return {
    spec,
    usage: {
      promptTokens: response.usage?.prompt_tokens,
      completionTokens: response.usage?.completion_tokens,
      totalTokens: response.usage?.total_tokens,
    },
  };
}

export { VALID_SECTION_KEYS, SECTION_SPECS };
