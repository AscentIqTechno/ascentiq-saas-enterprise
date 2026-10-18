import { Router } from 'express';
import {
  listPublicProducts, getPublicProduct, listPublicCategories,
  listAllProducts, createProduct, updateProduct, deleteProduct, listAllCategories,
  createCategory, updateCategory, deleteCategory,
} from '../../controllers/core/productController.js';
import { verifyAuth } from '../../middleware/auth.js';
import { requireMaster } from '../../middleware/requireMaster.js';

const router = Router();

router.get('/',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'List public products grouped by category' */
  listPublicProducts
);

router.get('/categories',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'List public categories' */
  listPublicCategories
);

router.get('/admin/all',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'List all products (admin)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, requireMaster, listAllProducts
);

router.post('/admin',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'Create product (master)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, requireMaster, createProduct
);

router.patch('/admin/:slug',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'Update product (master)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, requireMaster, updateProduct
);

router.delete('/admin/:slug',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'Delete product (master)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, requireMaster, deleteProduct
);

router.get('/:slug',
  /* #swagger.tags = ['Products'] */
  /* #swagger.summary = 'Get single product by slug' */
  getPublicProduct
);

export default router;

// ═══ CATEGORY ADMIN CRUD ═══
router.get('/admin/categories',
  /* #swagger.tags = ['Categories'] */
  /* #swagger.summary = 'List all categories (admin, includes inactive)' */
  /* #swagger.security = [{ bearerAuth: [] }] */
  verifyAuth, requireMaster, listAllCategories
);

router.post('/admin/categories', verifyAuth, requireMaster, createCategory);
router.patch('/admin/categories/:slug', verifyAuth, requireMaster, updateCategory);
router.delete('/admin/categories/:slug', verifyAuth, requireMaster, deleteCategory);
