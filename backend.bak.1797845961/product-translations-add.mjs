import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';
import { Category } from './models/core/Category.js';

await connectDB();

// Add translations field to schema at runtime is not needed — we just set field on docs.
// But schema needs to allow it. We'll update schema files separately.

// For now, just check existing data
const products = await Product.find({}, 'slug name tagline').lean();
console.log('Products:', products.length);
products.forEach(p => console.log('-', p.slug, '|', p.name));

const cats = await Category.find({}, 'slug name').lean();
console.log('Categories:', cats.length);
cats.forEach(c => console.log('-', c.slug, '|', c.name));

process.exit(0);
