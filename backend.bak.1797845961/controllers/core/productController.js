import { Product, PRODUCT_CATEGORIES } from '../../models/core/Product.js';
import { Category } from '../../models/core/Category.js';
import { ok, fail, created } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const SUPPORTED = ['en', 'zh', 'ja', 'hi'];

const applyLocale = (doc, locale) => {
  if (locale === 'en' || !doc?.translations?.[locale]) return doc;
  const tr = doc.translations[locale];
  return {
    ...doc,
    name: tr.name || doc.name,
    tagline: tr.tagline || doc.tagline,
    description: tr.description || doc.description,
    pricingLabel: tr.pricingLabel || doc.pricingLabel,
    badge: tr.badge || doc.badge,
    features: tr.features || doc.features,
  };
};

const getLocale = (req) => {
  const l = (req.query.locale || 'en').toLowerCase();
  return SUPPORTED.includes(l) ? l : 'en';
};

// ── PUBLIC: list all public products grouped by category ──
export const listPublicProducts = asyncHandler(async (req, res) => {
  const locale = getLocale(req);
  const { category, type, q, featured } = req.query;

  const filter = { isActive: true };
  if (category && PRODUCT_CATEGORIES.includes(category)) filter.category = category;
  if (type) filter.type = type;
  if (featured === 'true') filter.isFeatured = true;
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { tagline: { $regex: q, $options: 'i' } },
    { tags: { $in: [new RegExp(q, 'i')] } },
  ];

  const products = await Product.find(filter).sort({ category: 1, sortOrder: 1 }).lean();
  const cats = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();

  const locCats = cats.map((c) => applyLocale(c, locale));
  const locProducts = products.map((p) => applyLocale(p, locale));

  const grouped = locCats.map((c) => ({
    ...c,
    products: locProducts.filter((p) => p.category === c.slug),
  }));

  return ok(res, {
    categories: grouped,
    total: products.length,
  });
});

// ── PUBLIC: single product by slug ──
export const getPublicProduct = asyncHandler(async (req, res) => {
  const locale = getLocale(req);
  const { slug } = req.params;
  const product = await Product.findOne({ slug, isActive: true, isPublic: true }).lean();
  if (!product) return fail(res, 'Product not found', 404);
  return ok(res, { product: applyLocale(product, locale) });
});

// ── ADMIN: list all (includes inactive) ──
export const listAllProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find().sort({ category: 1, sortOrder: 1 }).lean();
  return ok(res, { products, count: products.length });
});

// ── ADMIN: create ──
export const createProduct = asyncHandler(async (req, res) => {
  const exists = await Product.findOne({ slug: req.body.slug });
  if (exists) return fail(res, 'Product slug already exists', 409);
  const product = await Product.create(req.body);
  return ok(res, { product }, 'Product created', 201);
});

// ── ADMIN: update ──
export const updateProduct = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await Product.findOneAndUpdate({ slug }, req.body, { new: true, runValidators: true });
  if (!product) return fail(res, 'Product not found', 404);
  return ok(res, { product }, 'Product updated');
});

// ── ADMIN: delete ──
export const deleteProduct = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await Product.findOneAndDelete({ slug });
  if (!product) return fail(res, 'Product not found', 404);
  return ok(res, null, 'Product deleted');
});

// ── PUBLIC: list categories ──
export const listPublicCategories = asyncHandler(async (req, res) => {
  const locale = getLocale(req);
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return ok(res, { categories: categories.map((c) => applyLocale(c, locale)) });
});

// ═══ CATEGORY ADMIN CRUD ═══
export const createCategory = asyncHandler(async (req, res) => {
  const existing = await Category.findOne({ slug: req.body.slug });
  if (existing) return fail(res, 'Category slug already exists', 409);
  const category = await Category.create(req.body);
  return created(res, category, 'Category created');
});

// ═══ CATEGORY ADMIN: list all (includes inactive) ═══
export const listAllCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
  return ok(res, { categories, count: categories.length });
});

// ═══ CATEGORY ADMIN: update ═══
export const updateCategory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const category = await Category.findOneAndUpdate({ slug }, req.body, { new: true, runValidators: true });
  if (!category) return fail(res, 'Category not found', 404);
  return ok(res, { category }, 'Category updated');
});

// ═══ CATEGORY ADMIN: delete ═══
export const deleteCategory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const category = await Category.findOneAndDelete({ slug });
  if (!category) return fail(res, 'Category not found', 404);
  return ok(res, null, 'Category deleted');
});
