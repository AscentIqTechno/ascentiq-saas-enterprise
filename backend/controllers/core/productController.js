import { Product, PRODUCT_CATEGORIES } from '../../models/core/Product.js';
import { Category } from '../../models/core/Category.js';
import { ok, fail, created } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

// ── PUBLIC: list all public products grouped by category ──
export const listPublicProducts = asyncHandler(async (req, res) => {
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

  // Fetch categories
  const cats = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean();

  // Group products by category
  const grouped = cats.map((c) => ({
    ...c,
    products: products.filter((p) => p.category === c.slug),
  }));

  return ok(res, {
    categories: grouped,
    total: products.length,
  });
});

// ── PUBLIC: single product by slug ──
export const getPublicProduct = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await Product.findOne({ slug, isActive: true, isPublic: true }).lean();
  if (!product) return fail(res, 'Product not found', 404);
  return ok(res, { product });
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
export const listPublicCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return ok(res, { categories });
});

// ═══ CATEGORY ADMIN CRUD ═══
export const createCategory = asyncHandler(async (req, res) => {
  const existing = await Category.findOne({ slug: req.body.slug });
  if (existing) return fail(res, 'Category slug already exists', 409);
  const category = await Category.create(req.body);
  return created(res, category, 'Category created');
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const category = await Category.findOneAndUpdate(
    { slug }, { $set: req.body }, { new: true, runValidators: true }
  );
  if (!category) return fail(res, 'Category not found', 404);
  return ok(res, category, 'Category updated');
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const category = await Category.findOneAndDelete({ slug });
  if (!category) return fail(res, 'Category not found', 404);
  return ok(res, { slug }, 'Category deleted');
});


// ═══ ADMIN — LIST ALL CATEGORIES (includes inactive) ═══
export const listAllCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({})
    .sort({ sortOrder: 1, name: 1 })
    .lean();
  return ok(res, { categories });
});
