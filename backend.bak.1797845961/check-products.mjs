import { connectDB } from './config/db.js';
import { Product } from './models/core/Product.js';
import { Tenant } from './models/core/Tenant.js';

await connectDB();

const products = await Product.find({}, 'slug appSlug name icon color tagline').lean();
console.log('=== PRODUCTS ===');
products.forEach(p => console.log(JSON.stringify({ slug: p.slug, appSlug: p.appSlug, name: p.name, icon: p.icon, color: p.color })));

const tenants = await Tenant.find({ 'activeApps.0': { $exists: true } }, 'name activeApps').lean();
console.log('\n=== TENANT activeApps ===');
tenants.forEach(t => {
  console.log(`Tenant: ${t.name}`);
  (t.activeApps || []).forEach(a => console.log('  -', a.appSlug, '| status:', a.status, '| planSlug:', a.planSlug));
});

process.exit(0);
