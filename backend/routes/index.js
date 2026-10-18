import { Router } from 'express';

import authRoutes from './core/auth.routes.js';
import tenantRoutes from './core/tenant.routes.js';
import cmsRoutes from './core/cms.routes.js';
import productRoutes from './core/products.routes.js';
import planRoutes from './core/plans.routes.js';
import publicRoutes from './core/public.routes.js';
import adminSettingsRoutes from './core/adminSettings.routes.js';
import adminRoutes from './core/admin.routes.js';
import uploadRoutes from './core/upload.routes.js';
import subscriptionRoutes from './core/subscription.routes.js';
import paymentRoutes from './core/payment.routes.js';
import builderRoutes from './apps/builder/index.js';
import hrmsRoutes from './apps/ascentiq-hrms/index.js';

const router = Router();

router.get('/',
  /* #swagger.tags = ['Health'] */
  /* #swagger.summary = 'API root / health' */
  (_req, res) => res.json({
    ok: true,
    message: 'AscentIQ API',
    version: '1.0.0',
  })
);

router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);
router.use('/cms', cmsRoutes);
router.use('/products', productRoutes);
router.use('/plans', planRoutes);
router.use('/public', publicRoutes);
router.use('/admin/settings', adminSettingsRoutes);
router.use('/admin', adminRoutes);
router.use('/payments', paymentRoutes);
router.use('/upload', uploadRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/apps/builder', builderRoutes);
router.use('/apps/hrms', hrmsRoutes);

export default router;
