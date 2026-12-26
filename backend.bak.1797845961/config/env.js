import dotenv from 'dotenv';
dotenv.config();

const required = ['MONGO_URI', 'JWT_SECRET', 'APP_JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}

const bool = (v, def = false) => v === undefined ? def : ['1','true','yes','on'].includes(String(v).toLowerCase());
const num = (v, def) => { const n = Number(v); return Number.isFinite(n) ? n : def; };

export const env = {
  frontendUrl: process.env.FRONTEND_URL || 'http://127.0.0.1:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI,

  jwtSecret: process.env.JWT_SECRET,
  appJwtSecret: process.env.APP_JWT_SECRET,
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenTtlDays: num(process.env.REFRESH_TOKEN_TTL_DAYS, 30),
  sessionTtlDays: num(process.env.SESSION_TTL_DAYS, 30),

  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim()).filter(Boolean),

  bcryptRounds: num(process.env.BCRYPT_ROUNDS, 12),
  maxLoginAttempts: num(process.env.MAX_LOGIN_ATTEMPTS, 5),
  lockDurationMinutes: num(process.env.LOCK_DURATION_MINUTES, 15),

  otp: {
    length: num(process.env.OTP_LENGTH, 6),
    ttlMinutes: num(process.env.OTP_TTL_MINUTES, 10),
    maxAttempts: num(process.env.OTP_MAX_ATTEMPTS, 5),
    resendCooldownSeconds: num(process.env.OTP_RESEND_COOLDOWN_SECONDS, 60),
  },

  email: {
    host: process.env.EMAIL_HOST || '',
    port: num(process.env.EMAIL_PORT, 587),
    secure: bool(process.env.EMAIL_SECURE, false),
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'AscentIQ <no-reply@ascentiqtechno.com>',
    replyTo: process.env.EMAIL_REPLY_TO || 'support@ascentiqtechno.com',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'ascentiq',
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  },

  payoutEncryptionKey: process.env.PAYOUT_ENCRYPTION_KEY || '',
  SECRETS_KEY: process.env.SECRETS_KEY || process.env.PAYOUT_ENCRYPTION_KEY || process.env.JWT_SECRET || '',

  razorpayx: {
    mode: process.env.RAZORPAYX_MODE || 'mock',
    keyId: process.env.RAZORPAYX_KEY_ID || '',
    keySecret: process.env.RAZORPAYX_KEY_SECRET || '',
    accountNumber: process.env.RAZORPAYX_ACCOUNT_NUMBER || '',
    webhookSecret: process.env.RAZORPAYX_WEBHOOK_SECRET || '',
    baseUrl: process.env.RAZORPAYX_BASE_URL || 'https://api.razorpay.com/v1',
  },

  trial: {
    defaultDays: num(process.env.DEFAULT_TRIAL_DAYS, 14),
  },
};
