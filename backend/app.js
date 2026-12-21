import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import swaggerUi from 'swagger-ui-express';

import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';
import { globalLimiter } from './middleware/rateLimit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const swaggerDocPath = join(__dirname, 'docs', 'swagger.json');

const app = express();

app.set('trust proxy', 1);
app.use(helmet());

const isDev = env.nodeEnv !== 'production';

// ── CORS ──
// Production: strict allow-list from env
// Development: any localhost / 127.0.0.1 port allowed
app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true); // curl / mobile / server-to-server

    if (env.corsOrigin.includes(origin)) return cb(null, true);

    if (isDev && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return cb(null, true);
    }

    logger.warn(`CORS blocked: ${origin}`);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '2mb', verify: (req, res, buf) => { try { req.rawBody = buf.toString('utf8'); } catch { /* noop */ } } }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(morgan(env.isProd ? 'combined' : 'dev'));

app.get('/health', (_req, res) => res.json({
  ok: true,
  platform: env.platformName,
  env: env.nodeEnv,
  time: new Date().toISOString(),
}));

if (fs.existsSync(swaggerDocPath)) {
  const swaggerDoc = JSON.parse(fs.readFileSync(swaggerDocPath, 'utf8'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'AscentIQ API Docs',
  }));
  app.get('/api-docs.json', (_req, res) => res.json(swaggerDoc));
}

app.use('/api', globalLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
