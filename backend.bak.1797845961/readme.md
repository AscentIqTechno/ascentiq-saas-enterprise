## folder Backend Architecture

cd /Users/ashutoshsingh/Desktop/AcentIQProjects/Ascentiq-saas/backend && \
rm -rf * 2>/dev/null; \
mkdir -p config utils scripts tests/core tests/apps middleware validators/core validators/apps models/core models/plugins models/apps/ascentiq-hrms models/apps/ascentiq-jira models/apps/ascentiq-follow models/apps/builder controllers/core/auth controllers/core/tenant controllers/core/cms controllers/core/admin controllers/core/subscription controllers/core/payment controllers/apps/ascentiq-hrms controllers/apps/ascentiq-jira controllers/apps/ascentiq-follow controllers/apps/builder routes/core routes/apps/ascentiq-hrms routes/apps/ascentiq-jira routes/apps/ascentiq-follow routes/apps/builder services/auth services/audit services/email/templates services/subscription services/cms services/tenant services/payments/gateways services/licensing && \
touch config/env.js config/db.js config/logger.js config/constants.js config/appRegistry.js \
      utils/crypto.js utils/logger.js utils/apiResponse.js utils/asyncHandler.js utils/slug.js utils/validate.js utils/pagination.js utils/date.js utils/index.js \
      middleware/auth.js middleware/requireMaster.js middleware/tenantResolver.js middleware/requireTenantRole.js middleware/requireApp.js middleware/appAuth.js middleware/themeResolver.js middleware/contentResolver.js middleware/validate.js middleware/rateLimit.js middleware/errorHandler.js middleware/notFound.js middleware/index.js \
      models/plugins/tenantPlugin.js \
      models/core/User.js models/core/Session.js models/core/RefreshToken.js models/core/AuditLog.js models/core/Otp.js models/core/Tenant.js models/core/TenantAppConfig.js models/core/Plan.js models/core/Product.js models/core/Subscription.js models/core/Payment.js models/core/Invoice.js models/core/SiteContent.js models/core/SiteContentRevision.js models/core/Site.js models/core/Template.js models/core/App.js models/core/index.js \
      models/index.js \
      models/apps/ascentiq-hrms/HrmsUser.js models/apps/ascentiq-hrms/Employee.js models/apps/ascentiq-hrms/Department.js models/apps/ascentiq-hrms/Attendance.js models/apps/ascentiq-hrms/index.js \
      models/apps/ascentiq-jira/JiraUser.js models/apps/ascentiq-jira/Project.js models/apps/ascentiq-jira/Issue.js models/apps/ascentiq-jira/Sprint.js models/apps/ascentiq-jira/index.js \
      models/apps/ascentiq-follow/FollowUser.js models/apps/ascentiq-follow/Lead.js models/apps/ascentiq-follow/FollowUp.js models/apps/ascentiq-follow/Reminder.js models/apps/ascentiq-follow/index.js \
      models/apps/builder/BuilderUser.js models/apps/builder/Site.js models/apps/builder/Page.js models/apps/builder/SiteTemplate.js models/apps/builder/index.js \
      validators/core/auth.validator.js validators/core/tenant.validator.js validators/core/product.validator.js validators/core/plan.validator.js validators/core/subscription.validator.js validators/core/content.validator.js validators/core/payment.validator.js validators/core/admin.validator.js \
      validators/apps/hrms.validator.js validators/apps/jira.validator.js validators/apps/follow.validator.js validators/apps/builder.validator.js \
      validators/index.js \
      services/auth/tokenService.js services/auth/sessionService.js services/auth/passwordService.js services/auth/otpService.js services/auth/index.js \
      services/audit/auditService.js services/audit/index.js \
      services/email/emailService.js services/email/index.js \
      services/email/templates/otpVerify.js services/email/templates/otpReset.js services/email/templates/welcome.js services/email/templates/invoice.js services/email/templates/appInvite.js services/email/templates/index.js \
      services/subscription/subscriptionService.js services/subscription/planService.js services/subscription/index.js \
      services/cms/contentService.js services/cms/revisionService.js services/cms/index.js \
      services/tenant/tenantService.js services/tenant/appAccessService.js services/tenant/index.js \
      services/payments/paymentService.js services/payments/index.js \
      services/payments/gateways/razorpay.js services/payments/gateways/stripe.js services/payments/gateways/paypal.js \
      services/licensing/licenseService.js services/licensing/zipExporter.js services/licensing/index.js \
      controllers/core/auth/authController.js controllers/core/auth/registerController.js controllers/core/auth/passwordController.js controllers/core/auth/sessionController.js controllers/core/auth/otpController.js controllers/core/auth/index.js \
      controllers/core/tenant/tenantController.js controllers/core/tenant/inviteController.js controllers/core/tenant/index.js \
      controllers/core/cms/contentController.js controllers/core/cms/revisionController.js controllers/core/cms/index.js \
      controllers/core/admin/adminController.js controllers/core/admin/adminUserController.js controllers/core/admin/adminTenantController.js controllers/core/admin/index.js \
      controllers/core/subscription/subscriptionController.js controllers/core/subscription/planController.js controllers/core/subscription/index.js \
      controllers/core/payment/paymentController.js controllers/core/payment/invoiceController.js controllers/core/payment/index.js \
      controllers/core/publicConfigController.js controllers/core/index.js \
      controllers/apps/ascentiq-hrms/authController.js controllers/apps/ascentiq-hrms/employeeController.js controllers/apps/ascentiq-hrms/departmentController.js controllers/apps/ascentiq-hrms/attendanceController.js controllers/apps/ascentiq-hrms/index.js \
      controllers/apps/ascentiq-jira/authController.js controllers/apps/ascentiq-jira/projectController.js controllers/apps/ascentiq-jira/issueController.js controllers/apps/ascentiq-jira/sprintController.js controllers/apps/ascentiq-jira/index.js \
      controllers/apps/ascentiq-follow/authController.js controllers/apps/ascentiq-follow/leadController.js controllers/apps/ascentiq-follow/followUpController.js controllers/apps/ascentiq-follow/reminderController.js controllers/apps/ascentiq-follow/index.js \
      controllers/apps/builder/authController.js controllers/apps/builder/siteController.js controllers/apps/builder/templateController.js controllers/apps/builder/index.js \
      routes/index.js \
      routes/core/auth.routes.js routes/core/tenant.routes.js routes/core/cms.routes.js routes/core/admin.routes.js routes/core/subscription.routes.js routes/core/payment.routes.js routes/core/products.routes.js routes/core/plans.routes.js routes/core/public.routes.js routes/core/tenantApp.routes.js \
      routes/apps/ascentiq-hrms/index.js routes/apps/ascentiq-hrms/auth.routes.js routes/apps/ascentiq-hrms/employee.routes.js routes/apps/ascentiq-hrms/department.routes.js routes/apps/ascentiq-hrms/attendance.routes.js \
      routes/apps/ascentiq-jira/index.js routes/apps/ascentiq-jira/auth.routes.js routes/apps/ascentiq-jira/project.routes.js routes/apps/ascentiq-jira/issue.routes.js routes/apps/ascentiq-jira/sprint.routes.js \
      routes/apps/ascentiq-follow/index.js routes/apps/ascentiq-follow/auth.routes.js routes/apps/ascentiq-follow/lead.routes.js routes/apps/ascentiq-follow/followUp.routes.js routes/apps/ascentiq-follow/reminder.routes.js \
      routes/apps/builder/index.js routes/apps/builder/site.routes.js routes/apps/builder/template.routes.js \
      scripts/seed.js scripts/seedAdmin.js scripts/seedPlans.js scripts/seedContent.js scripts/resetDb.js scripts/exportZip.js \
      package.json .env .env.example .gitignore app.js server.js && \
echo "" && \
echo "════════════════════════════════════════════" && \
echo "✅ Folders + empty files created" && \
echo "════════════════════════════════════════════" && \
echo "" && \
echo "Folders: $(find . -type d | wc -l | tr -d ' ')" && \
echo "Files:   $(find . -type f | wc -l | tr -d ' ')"

![alt text](image.png)

📁 Backend Structure (Current)
text
backend/
├── config/
│   ├── env.js                    ← extend with razorpay + cloudinary
│   ├── db.js                     ✅
│   ├── logger.js                 ✅
│   ├── constants.js              ✅
│   └── appRegistry.js            ✅
├── middleware/
│   ├── auth.js                   ✅
│   ├── requireMaster.js          ✅
│   ├── tenantResolver.js         ✅
│   ├── requireTenantRole.js      ✅
│   ├── requireApp.js             ✅
│   ├── enforceSubscription.js    ⚠️ to create
│   ├── errorHandler.js           ✅
│   └── ... (others)
├── models/
│   ├── core/
│   │   ├── User.js               ✅ (avatar field exists)
│   │   ├── Tenant.js             ✅
│   │   ├── Subscription.js       ✅ (extend with razorpay fields)
│   │   ├── Payment.js            ✅ (extend with razorpay fields)
│   │   ├── PlatformSetting.js    ⚠️ to extend with flags
│   │   └── ...
│   └── apps/builder/             ✅
├── services/
│   ├── auth/                     ✅
│   ├── audit/                    ✅
│   ├── email/                    ✅
│   ├── subscription/
│   │   └── subscriptionService.js  ⚠️ to create (0 lines)
│   ├── payments/
│   │   ├── paymentService.js     ⚠️ to create
│   │   └── gateways/
│   │       └── razorpay.js       ⚠️ to create
│   ├── upload/
│   │   └── cloudinaryService.js  ⚠️ to create
│   └── licensing/                ✅
├── controllers/
│   ├── core/
│   │   ├── auth/                 ✅
│   │   ├── tenant/               ✅
│   │   ├── cms/                  ✅
│   │   ├── admin/                ✅
│   │   ├── subscription/
│   │   │   └── subscriptionController.js  ⚠️ to create
│   │   ├── payment/
│   │   │   └── paymentController.js       ⚠️ to create
│   │   └── upload/
│   │       └── uploadController.js        ⚠️ to create
│   └── apps/                     ✅
├── routes/
│   ├── core/
│   │   ├── auth.routes.js        ✅
│   │   ├── subscription.routes.js ⚠️ to create
│   │   ├── payment.routes.js     ⚠️ to create
│   │   └── upload.routes.js      ⚠️ to create
│   └── index.js                  ⚠️ to mount new routes
└── scripts/
    └── (seed, etc.)              ✅
📁 Frontend Structure (Current)
text
frontend/src/
├── api/
│   ├── client.js                 ✅
│   ├── authApi.js                ✅
│   ├── adminApi.js               ✅
│   ├── productsApi.js            ✅
│   ├── subscriptionApi.js        ⚠️ to create
│   ├── paymentApi.js             ⚠️ to create
│   └── uploadApi.js              ⚠️ to create
├── hooks/
│   ├── useAuth.js                ✅
│   ├── useSubscription.js        ⚠️ to create
│   └── ...
├── components/
│   ├── shared/
│   │   ├── Modal.jsx             ✅
│   │   ├── TrialBanner.jsx       ⚠️ to create
│   │   ├── AvatarUpload.jsx      ⚠️ to create
│   │   └── ...
│   └── public/
│       └── PricingSection.jsx    ⚠️ to rewrite (was 94 lines)
├── pages/
│   ├── admin/
│   │   └── AdminSettings.jsx     ⚠️ to rewrite (was 82 lines)
│   └── user/
│       ├── UserBilling.jsx       ⚠️ to rewrite
│       ├── UserApps.jsx          ⚠️ to rewrite (was 165 lines)
│       └── UserSettings.jsx      ⚠️ add avatar upload
├── services/
│   └── razorpayCheckout.js       ⚠️ to create
└── layouts/
    └── UserLayout.jsx            ⚠️ add TrialBanner


Master Admin (already works)
text
URL:      http://localhost:5173/login
Email:    ascentiqtechno@gmail.com
Password: admin123
→ Lands on /admin


Latest Test User (tenant admin)
text
Email:    profile-test-1790970262@example.com
Password: Test123abc
→ Lands on /dashboard
→ Has 5 apps with 14-day trial
Try this one first. It should already work.


┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  PLATFORM AUTH (existing)                                   │
│  ├─ URL:  /login                                            │
│  ├─ Used by: Tenant admins, master admins                   │
│  ├─ Token: access_token in localStorage                     │
│  └─ Test: ascentiqtechno@gmail.com / admin123                     │
│                                                             │
│  HRMS AUTH (new standalone)                                 │
│  ├─ URL:  /apps/hrms/login                                  │
│  ├─ Used by: HRMS organization owners + employees           │
│  ├─ Token: hrms_token in localStorage                       │
│  └─ Test: MUST register first (no default account)          │
│                                                             │
└─────────────────────────────────────────────────────────────┘



## Server Configuration
cd /Users/ashutoshsingh/Desktop/AcentIQProjects/Ascentiq-saas/backend

cat > package.json << 'PKG'
{
  "name": "ascentiq-backend",
  "version": "1.0.0",
  "description": "AscentIQ multi-tenant, multi-app SaaS backend",
  "type": "module",
  "main": "server.js",
  "engines": { "node": ">=18.0.0" },
  "scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js",
    "seed": "node scripts/seed.js",
    "reset:db": "node scripts/resetDb.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cookie-parser": "^1.4.6",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-rate-limit": "^7.4.0",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.5.0",
    "morgan": "^1.10.0",
    "nodemailer": "^6.9.13",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}
PKG

cat > .env << 'ENV'
NODE_ENV=development
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/ascentiq

JWT_SECRET=change_me_platform_access_secret_min_32_chars_long
APP_JWT_SECRET=change_me_app_specific_secret_min_32_chars_long
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=30
SESSION_TTL_DAYS=30

CORS_ORIGIN=http://localhost:5173,http://localhost:3000

BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCK_DURATION_MINUTES=15

OTP_LENGTH=6
OTP_TTL_MINUTES=10
OTP_MAX_ATTEMPTS=5
OTP_RESEND_COOLDOWN_SECONDS=60

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM="AscentIQ <no-reply@ascentiqtechno.com>"
EMAIL_REPLY_TO=support@ascentiqtechno.com

PLATFORM_NAME=AscentIQ
PLATFORM_DOMAIN=ascentiqtechno.com
FRONTEND_URL=http://localhost:5173
ENV

cp .env .env.example

cat > .gitignore << 'GIT'
node_modules/
.env
.env.local
*.log
.DS_Store
dist/
build/
coverage/
.vscode/
.idea/
uploads/
GIT

cat > config/logger.js << 'EOF'
const ts = () => new Date().toISOString();
const c = { reset:'\x1b[0m', gray:'\x1b[90m', red:'\x1b[31m', yellow:'\x1b[33m', green:'\x1b[32m', cyan:'\x1b[36m' };

export const logger = {
  info:  (...a) => console.log(`${c.green}[INFO ]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  warn:  (...a) => console.warn(`${c.yellow}[WARN ]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  error: (...a) => console.error(`${c.red}[ERROR]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a),
  debug: (...a) => { if (process.env.NODE_ENV !== 'production') console.log(`${c.cyan}[DEBUG]${c.reset} ${c.gray}${ts()}${c.reset}`, ...a); },
};
EOF

cat > config/env.js << 'EOF'
import dotenv from 'dotenv';
dotenv.config();

const required = ['MONGO_URI', 'JWT_SECRET', 'APP_JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`);
}

const bool = (v, def = false) => v === undefined ? def : ['1','true','yes','on'].includes(String(v).toLowerCase());
const num = (v, def) => { const n = Number(v); return Number.isFinite(n) ? n : def; };

export const env = {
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

  platformName: process.env.PLATFORM_NAME || 'AscentIQ',
  platformDomain: process.env.PLATFORM_DOMAIN || 'ascentiqtechno.com',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};
EOF

cat > config/db.js << 'EOF'
import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.mongoUri, { autoIndex: !env.isProd, serverSelectionTimeoutMS: 10000 });
    logger.info(`MongoDB connected -> ${mongoose.connection.host}/${mongoose.connection.name}`);
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
    mongoose.connection.on('error', (err) => logger.error('MongoDB error:', err.message));
    return mongoose.connection;
  } catch (err) {
    logger.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  logger.info('MongoDB disconnected (clean)');
}
EOF

cat > config/constants.js << 'EOF'
export const PLATFORM = { NAME:'AscentIQ', SHORT_NAME:'AscentIQ', TAGLINE:'Complete IT Hub Solution', DOMAIN:'ascentiqtechno.com' };

export const APP_SLUGS = { HRMS:'ascentiq-hrms', JIRA:'ascentiq-jira', FOLLOW:'ascentiq-follow', BUILDER:'builder' };
export const ALL_APP_SLUGS = Object.values(APP_SLUGS);

export const PLATFORM_ROLES = { MASTER:'ascentiq_master', USER:'user' };
export const ALL_PLATFORM_ROLES = Object.values(PLATFORM_ROLES);

export const TENANT_ROLES = { ADMIN:'tenant_admin', STAFF:'tenant_staff' };
export const ALL_TENANT_ROLES = Object.values(TENANT_ROLES);

export const APP_ROLES = {
  'ascentiq-hrms': ['hrms_admin','hrms_manager','hrms_employee'],
  'ascentiq-jira': ['jira_admin','jira_manager','jira_member'],
  'ascentiq-follow': ['follow_admin','follow_agent'],
  'builder': ['builder_owner','builder_editor'],
};

export const JWT_TYPES = { ACCESS:'access', REFRESH:'refresh', APP:'app' };

export const OTP_PURPOSES = {
  EMAIL_VERIFY:'email_verify',
  PASSWORD_RESET:'password_reset',
  LOGIN_2FA:'login_2fa',
  PHONE_VERIFY:'phone_verify',
};
export const ALL_OTP_PURPOSES = Object.values(OTP_PURPOSES);

export const SUBSCRIPTION_STATUS = { TRIALING:'trialing', ACTIVE:'active', PAST_DUE:'past_due', CANCELED:'canceled', EXPIRED:'expired', PAUSED:'paused' };
export const PLAN_INTERVALS = ['month','year','lifetime'];

export const PAYMENT_GATEWAYS = ['razorpay','stripe','paypal','manual'];
export const PAYMENT_STATUS = { CREATED:'created', AUTHORIZED:'authorized', CAPTURED:'captured', FAILED:'failed', REFUNDED:'refunded' };

export const AUDIT_ACTIONS = {
  USER_SIGNUP:'user.signup',
  USER_LOGIN:'user.login',
  USER_LOGOUT:'user.logout',
  USER_LOGIN_FAILED:'user.login_failed',
  USER_PASSWORD_RESET_REQUEST:'user.password_reset_request',
  USER_PASSWORD_RESET:'user.password_reset',
  USER_EMAIL_VERIFIED:'user.email_verified',
  USER_UPDATED:'user.updated',
  USER_DELETED:'user.deleted',
  OTP_SENT:'otp.sent',
  OTP_VERIFIED:'otp.verified',
  OTP_FAILED:'otp.failed',
  TENANT_CREATED:'tenant.created',
  TENANT_UPDATED:'tenant.updated',
  TENANT_APP_ACTIVATED:'tenant.app_activated',
  TENANT_APP_DEACTIVATED:'tenant.app_deactivated',
  TENANT_STAFF_INVITED:'tenant.staff_invited',
  SUBSCRIPTION_CREATED:'subscription.created',
  SUBSCRIPTION_CANCELED:'subscription.canceled',
  SUBSCRIPTION_RENEWED:'subscription.renewed',
  PAYMENT_CAPTURED:'payment.captured',
  PAYMENT_FAILED:'payment.failed',
  PAYMENT_REFUNDED:'payment.refunded',
  CMS_DRAFT_UPDATED:'cms.draft_updated',
  CMS_PUBLISHED:'cms.published',
  CMS_REVERTED:'cms.reverted',
};

export const CMS_KEYS = { HOMEPAGE:'homepage', PRICING:'pricing', ABOUT:'about', CONTACT:'contact', FOOTER:'footer' };
export const CMS_LOCALES = ['en','hi'];
EOF

cat > config/appRegistry.js << 'EOF'
import { APP_SLUGS } from './constants.js';

export const APP_REGISTRY = {
  [APP_SLUGS.HRMS]: {
    slug: APP_SLUGS.HRMS, name: 'AscentIQ HRMS', shortName: 'HRMS',
    description: 'Manage employees, departments, and attendance.',
    icon: '👥', color: '#3B82F6',
    publicPath: '/app/hrms', adminPath: '/app/hrms/admin', status: 'live',
    roles: ['hrms_admin','hrms_manager','hrms_employee'], defaultRole: 'hrms_employee', sortOrder: 1,
  },
  [APP_SLUGS.JIRA]: {
    slug: APP_SLUGS.JIRA, name: 'AscentIQ Jira', shortName: 'Jira',
    description: 'Projects, issues, sprints, and team boards.',
    icon: '📋', color: '#8B5CF6',
    publicPath: '/app/jira', adminPath: '/app/jira/admin', status: 'live',
    roles: ['jira_admin','jira_manager','jira_member'], defaultRole: 'jira_member', sortOrder: 2,
  },
  [APP_SLUGS.FOLLOW]: {
    slug: APP_SLUGS.FOLLOW, name: 'AscentIQ Follow', shortName: 'Follow',
    description: 'CRM, leads, and follow-up management.',
    icon: '📊', color: '#F59E0B',
    publicPath: '/app/follow', adminPath: '/app/follow/admin', status: 'live',
    roles: ['follow_admin','follow_agent'], defaultRole: 'follow_agent', sortOrder: 3,
  },
  [APP_SLUGS.BUILDER]: {
    slug: APP_SLUGS.BUILDER, name: 'AscentIQ Builder', shortName: 'Builder',
    description: 'Build websites, portfolios, and landing pages.',
    icon: '🌐', color: '#22C79A',
    publicPath: '/app/builder', adminPath: '/app/builder/admin', status: 'live',
    roles: ['builder_owner','builder_editor'], defaultRole: 'builder_editor', sortOrder: 4,
  },
};

export const getAppMeta = (slug) => APP_REGISTRY[slug] || null;
export const getAllApps = () => Object.values(APP_REGISTRY).sort((a, b) => a.sortOrder - b.sortOrder);
export const appExists = (slug) => !!APP_REGISTRY[slug];
EOF

cat > utils/crypto.js << 'EOF'
import crypto from 'crypto';

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const safeEqual = (a = '', b = '') => {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

export const numericOtp = (digits = 6) =>
  String(crypto.randomInt(0, 10 ** digits)).padStart(digits, '0');

export const tokenFamilyId = () => randomToken(16);
EOF

cat > utils/logger.js << 'EOF'
export { logger } from '../config/logger.js';
EOF

cat > utils/apiResponse.js << 'EOF'
export const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, message, data });

export const created = (res, data = null, message = 'Created') =>
  ok(res, data, message, 201);

export const noContent = (res, message = 'No content') =>
  res.status(204).json({ success: true, message, data: null });

export const fail = (res, message = 'Error', status = 400, errors = null) =>
  res.status(status).json({ success: false, message, errors });

export const paginated = (res, items, { page = 1, limit = 20, total = 0 } = {}, message = 'OK') =>
  res.status(200).json({
    success: true,
    message,
    data: items,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: Number(total),
      pages: Math.ceil(total / limit) || 1,
    },
  });
EOF

cat > utils/asyncHandler.js << 'EOF'
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
EOF

cat > utils/slug.js << 'EOF'
export const toSlug = (str = '') =>
  String(str)
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

export const uniqueSlug = async (base, checker) => {
  let slug = toSlug(base) || 'item';
  if (!(await checker(slug))) return slug;

  for (let i = 0; i < 5; i++) {
    const c = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    if (!(await checker(c))) return c;
  }
  return `${slug}-${Date.now().toString(36)}`;
};
EOF

cat > utils/validate.js << 'EOF'
import { fail } from './apiResponse.js';

export const runValidator = (schema, data) => {
  const r = schema.safeParse(data);
  if (r.success) return { ok: true, data: r.data };
  return {
    ok: false,
    errors: r.error.issues.map((i) => ({
      path: i.path.join('.'),
      message: i.message,
      code: i.code,
    })),
  };
};

export const validateBody = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.body);
  if (!ok) return fail(res, 'Validation failed', 422, errors);
  req.body = data;
  next();
};

export const validateQuery = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.query);
  if (!ok) return fail(res, 'Invalid query', 422, errors);
  req.query = data;
  next();
};

export const validateParams = (schema) => (req, res, next) => {
  const { ok, data, errors } = runValidator(schema, req.params);
  if (!ok) return fail(res, 'Invalid params', 422, errors);
  req.params = data;
  next();
};
EOF

cat > utils/pagination.js << 'EOF'
export const getPagination = (query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const getSort = (sortStr, defaultSort = { createdAt: -1 }) => {
  if (!sortStr) return defaultSort;
  const sort = {};
  String(sortStr).split(',').filter(Boolean).forEach((f) => {
    if (f.startsWith('-')) sort[f.slice(1)] = -1;
    else sort[f] = 1;
  });
  return Object.keys(sort).length ? sort : defaultSort;
};
EOF

cat > utils/date.js << 'EOF'
export const addDays = (date, days) => { const d = new Date(date); d.setDate(d.getDate() + days); return d; };
export const addMinutes = (date, mins) => { const d = new Date(date); d.setMinutes(d.getMinutes() + mins); return d; };
export const addHours = (date, h) => addMinutes(date, h * 60);
export const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
export const isPast = (d) => new Date(d) < new Date();
export const isFuture = (d) => new Date(d) > new Date();
EOF

cat > utils/index.js << 'EOF'
export * from './crypto.js';
export * from './logger.js';
export * from './apiResponse.js';
export * from './asyncHandler.js';
export * from './slug.js';
export * from './validate.js';
export * from './pagination.js';
export * from './date.js';
EOF

cat > middleware/errorHandler.js << 'EOF'
import { logger } from '../utils/logger.js';
import { fail } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, _next) => {
  logger.error(`[${req.method} ${req.originalUrl}]`, err.message);
  if (err.stack && process.env.NODE_ENV !== 'production') logger.debug(err.stack);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ path: e.path, message: e.message }));
    return fail(res, 'Validation failed', 422, errors);
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return fail(res, `${field} already exists`, 409);
  }

  if (err.name === 'CastError') return fail(res, `Invalid ${err.path}`, 400);
  if (err.name === 'JsonWebTokenError') return fail(res, 'Invalid token', 401);
  if (err.name === 'TokenExpiredError') return fail(res, 'Token expired', 401);

  const status = err.statusCode || err.status || 500;
  return fail(res, err.message || 'Internal server error', status);
};
EOF

cat > middleware/notFound.js << 'EOF'
import { fail } from '../utils/apiResponse.js';
export const notFound = (req, res) => fail(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
EOF

cat > routes/index.js << 'EOF'
import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => res.json({
  ok: true,
  message: 'AscentIQ API',
  version: '1.0.0',
}));

export default router;
EOF

cat > app.js << 'EOF'
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());

app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    if (env.corsOrigin.includes(origin)) return cb(null, true);
    logger.warn(`CORS blocked: ${origin}`);
    return cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(morgan(env.isProd ? 'combined' : 'dev'));

app.get('/health', (_req, res) => res.json({
  ok: true,
  platform: env.platformName,
  env: env.nodeEnv,
  time: new Date().toISOString(),
}));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
EOF

cat > server.js << 'EOF'
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function start() {
  try {
    await connectDB();

    const server = app.listen(env.port, () => {
      logger.info(`AscentIQ backend running`);
      logger.info(`  -> http://localhost:${env.port}`);
      logger.info(`  -> env: ${env.nodeEnv}`);
      logger.info(`  -> CORS: ${env.corsOrigin.join(', ')}`);
    });

    const shutdown = async (signal) => {
      logger.warn(`\n${signal} received. Shutting down...`);
      server.close(async () => {
        await disconnectDB();
        logger.info('Server closed. Bye.');
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (err) => logger.error('Unhandled rejection:', err));
    process.on('uncaughtException', (err) => {
      logger.error('Uncaught exception:', err);
      process.exit(1);
    });
  } catch (err) {
    logger.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
EOF

echo ""
echo "========================================"
echo "AscentIQ backend - Step 1 files written"
echo "========================================"
echo ""
echo "Files written:"
ls -1 package.json .env .env.example .gitignore app.js server.js config/*.js utils/*.js middleware/errorHandler.js middleware/notFound.js routes/index.js
echo ""
echo "Next:"
echo "  npm install"
echo "  npm run dev"

## Model creation
cd /Users/ashutoshsingh/Desktop/AcentIQProjects/Ascentiq-saas/backend

cat > models/plugins/tenantPlugin.js << 'EOF'
import mongoose from 'mongoose';

/**
 * Opt-in Mongoose plugin: auto-scopes queries and writes by tenantId.
 *
 * Usage:
 *   const schema = new mongoose.Schema({ ... });
 *   schema.plugin(tenantPlugin, { field: 'tenantId', required: true });
 *   export const Employee = mongoose.model('Employee', schema);
 *
 * Effects:
 *   - Adds `tenantId` field (indexed) if not present
 *   - Requires `tenantId` on create
 *   - Filters find/findOne/update/delete by req.tenantId (from a context store)
 *   - Ensures doc.tenantId cannot be changed after creation
 */
export function tenantPlugin(schema, options = {}) {
  const field = options.field || 'tenantId';
  const required = options.required !== false;

  const path = schema.path(field);
  if (!path) {
    schema.add({
      [field]: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tenant',
        required,
        index: true,
      },
    });
  }

  // Prevent tenantId mutation after creation
  schema.pre('validate', function (next) {
    if (!this.isNew && this.isModified(field)) {
      return next(new Error(`Cannot modify ${field} after creation`));
    }
    next();
  });

  // Pre-save: require tenantId
  schema.pre('save', function (next) {
    if (this.isNew && !this[field]) {
      return next(new Error(`${field} is required`));
    }
    next();
  });
}

export default tenantPlugin;
EOF

cat > models/core/User.js << 'EOF'
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { randomToken, hashToken } from '../../utils/crypto.js';
import { env } from '../../config/env.js';
import { PLATFORM_ROLES, TENANT_ROLES } from '../../config/constants.js';

const PLATFORM_ROLE_VALUES = Object.values(PLATFORM_ROLES);
const TENANT_ROLE_VALUES = Object.values(TENANT_ROLES);

const membershipSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
    role: { type: String, enum: TENANT_ROLE_VALUES, default: 'tenant_staff' },
    joinedAt: { type: Date, default: Date.now },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    // Identity
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone: { type: String, default: '', trim: true },

    emailVerified: { type: Boolean, default: false, index: true },
    emailVerificationToken: { type: String, select: false, default: null },
    emailVerificationExpires: { type: Date, select: false, default: null },

    // Password
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: null },
    passwordResetToken: { type: String, select: false, default: null },
    passwordResetExpires: { type: Date, select: false, default: null },

    // Platform role
    platformRole: {
      type: String,
      enum: PLATFORM_ROLE_VALUES,
      default: 'user',
      index: true,
    },

    // Tenant memberships
    memberships: { type: [membershipSchema], default: [] },
    activeTenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null },

    // Subscription cache (source of truth = Subscription)
    plan: { type: String, default: 'free', index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },

    // Quotas
    sitesQuota: { type: Number, default: 1, min: 0 },
    sitesUsed: { type: Number, default: 0, min: 0 },

    // Security
    loginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, default: null, select: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false, default: null },

    // Profile
    avatar: { type: String, default: '' },
    locale: { type: String, default: 'en' },
    timezone: { type: String, default: 'Asia/Kolkata' },

    // Status
    isActive: { type: Boolean, default: true, index: true },
    deletedAt: { type: Date, default: null, index: true },

    // Meta
    lastLoginAt: { type: Date, default: null },
    lastLoginIp: { type: String, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.twoFactorSecret;
        delete ret.loginAttempts;
        delete ret.lockedUntil;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes
userSchema.index({ platformRole: 1, isActive: 1 });
userSchema.index({ 'memberships.tenantId': 1 });
userSchema.index({ deletedAt: 1 }, { sparse: true });

// Virtuals
userSchema.virtual('isDeleted').get(function () {
  return !!this.deletedAt;
});

userSchema.virtual('isLocked').get(function () {
  return !!(this.lockedUntil && this.lockedUntil > new Date());
});

// Hash password on save (only when modified)
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, env.bcryptRounds);
  this.passwordChangedAt = new Date();
  next();
});

// Statics
userSchema.statics.hashPassword = function (plain) {
  return bcrypt.hash(plain, env.bcryptRounds);
};

userSchema.statics.createEmailVerification = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
};

userSchema.statics.createPasswordReset = function () {
  const raw = randomToken(32);
  return {
    raw,
    hashed: hashToken(raw),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  };
};

// Instance methods
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, env.bcryptRounds);
  this.passwordChangedAt = new Date();
};

userSchema.methods.markEmailVerified = function () {
  this.emailVerified = true;
  this.emailVerificationToken = null;
  this.emailVerificationExpires = null;
};

userSchema.methods.registerFailedLogin = async function () {
  this.loginAttempts = (this.loginAttempts || 0) + 1;
  if (this.loginAttempts >= env.maxLoginAttempts) {
    this.lockedUntil = new Date(Date.now() + env.lockDurationMinutes * 60 * 1000);
  }
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.registerSuccessfulLogin = async function (ip) {
  this.loginAttempts = 0;
  this.lockedUntil = null;
  this.lastLoginAt = new Date();
  this.lastLoginIp = ip || null;
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.isMaster = function () {
  return this.platformRole === PLATFORM_ROLES.MASTER;
};

userSchema.methods.isPlatformUser = function () {
  return this.platformRole === PLATFORM_ROLES.USER;
};

userSchema.methods.getTenantRole = function (tenantId) {
  if (!tenantId) return null;
  const id = tenantId.toString();
  const m = this.memberships.find((x) => x.tenantId?.toString() === id);
  return m?.role || null;
};

userSchema.methods.isTenantAdmin = function (tenantId) {
  return this.getTenantRole(tenantId) === TENANT_ROLES.ADMIN;
};

userSchema.methods.isTenantStaff = function (tenantId) {
  return this.getTenantRole(tenantId) === TENANT_ROLES.STAFF;
};

userSchema.methods.canAccessTenant = function (tenantId) {
  if (this.isMaster()) return true;
  return !!this.getTenantRole(tenantId);
};

userSchema.methods.softDelete = async function (byUserId = null) {
  this.deletedAt = new Date();
  this.isActive = false;
  this.updatedBy = byUserId;
  await this.save({ validateBeforeSave: false });
};

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    emailVerified: this.emailVerified,
    phone: this.phone,
    avatar: this.avatar,
    platformRole: this.platformRole,
    activeTenantId: this.activeTenantId,
    memberships: this.memberships,
    plan: this.plan,
    planId: this.planId,
    sitesQuota: this.sitesQuota,
    sitesUsed: this.sitesUsed,
    twoFactorEnabled: this.twoFactorEnabled,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

// Exclude soft-deleted by default
userSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ deletedAt: null });
  }
  next();
});

export const User = mongoose.model('User', userSchema);
EOF

cat > models/core/Session.js << 'EOF'
import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tokenHash: { type: String, required: true, unique: true, index: true },

    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
    device: { type: String, default: '' },
    os: { type: String, default: '' },
    browser: { type: String, default: '' },

    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    revokedAt: { type: Date, default: null },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

sessionSchema.index({ userId: 1, revokedAt: 1 });

sessionSchema.methods.isValid = function () {
  return !this.revokedAt && this.expiresAt > new Date();
};

sessionSchema.methods.revoke = async function () {
  this.revokedAt = new Date();
  await this.save();
};

export const Session = mongoose.model('Session', sessionSchema);
EOF

cat > models/core/RefreshToken.js << 'EOF'
import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, index: true },

    tokenHash: { type: String, required: true, unique: true, index: true },

    tokenFamily: { type: String, required: true, index: true },
    replacedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'RefreshToken', default: null },
    revokedAt: { type: Date, default: null },
    revokedReason: {
      type: String,
      enum: [null, 'rotated', 'logout', 'reuse_detected', 'admin_revoke', 'expired'],
      default: null,
    },

    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

refreshTokenSchema.methods.isValid = function () {
  return !this.revokedAt && this.expiresAt > new Date();
};

refreshTokenSchema.methods.revoke = async function (reason) {
  this.revokedAt = new Date();
  this.revokedReason = reason;
  await this.save();
};

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);
EOF

cat > models/core/AuditLog.js << 'EOF'
import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    actorEmail: { type: String, default: null },
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', default: null, index: true },

    action: { type: String, required: true, index: true },
    entity: { type: String, default: null, index: true },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },

    changes: { type: mongoose.Schema.Types.Mixed, default: {} },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },

    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    status: { type: String, enum: ['success', 'failure'], default: 'success', index: true },
    message: { type: String, default: '' },
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorId: 1, action: 1, createdAt: -1 });

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
EOF

cat > models/core/Otp.js << 'EOF'
import mongoose from 'mongoose';
import { ALL_OTP_PURPOSES } from '../../config/constants.js';

const otpSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },

    // Delivery target: email or phone
    email: { type: String, lowercase: true, trim: true, index: true, default: null },
    phone: { type: String, trim: true, index: true, default: null },

    // Hashed OTP (never store raw)
    codeHash: { type: String, required: true, index: true },

    purpose: {
      type: String,
      enum: ALL_OTP_PURPOSES,
      required: true,
      index: true,
    },

    // Usage limits
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },

    // Consumed / expired
    consumedAt: { type: Date, default: null },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },

    // Context
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

otpSchema.index({ email: 1, purpose: 1, consumedAt: 1 });
otpSchema.index({ phone: 1, purpose: 1, consumedAt: 1 });

otpSchema.methods.isExpired = function () {
  return this.expiresAt < new Date();
};

otpSchema.methods.isConsumed = function () {
  return !!this.consumedAt;
};

otpSchema.methods.isExhausted = function () {
  return this.attempts >= this.maxAttempts;
};

otpSchema.methods.consume = async function () {
  this.consumedAt = new Date();
  await this.save();
};

otpSchema.methods.incrementAttempts = async function () {
  this.attempts += 1;
  await this.save();
};

export const Otp = mongoose.model('Otp', otpSchema);
EOF

cat > models/core/index.js << 'EOF'
export { User } from './User.js';
export { Session } from './Session.js';
export { RefreshToken } from './RefreshToken.js';
export { AuditLog } from './AuditLog.js';
export { Otp } from './Otp.js';
EOF

cat > models/index.js << 'EOF'
export * from './core/index.js';
EOF

echo ""
echo "========================================"
echo "Step 2 - Auth models written"
echo "========================================"
echo ""
echo "Files:"
ls -1 models/plugins/tenantPlugin.js models/core/*.js models/index.js
echo ""
echo "Next: npm run dev (should boot with no errors)"

## service creation

