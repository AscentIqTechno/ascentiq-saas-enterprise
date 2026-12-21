import { connectDB } from './config/db.js';
import { SiteContent } from './models/core/SiteContent.js';
await connectDB();
const doc = await SiteContent.findOne({ key: 'homepage', locale: 'en' }).lean();
console.log(JSON.stringify(doc.published, null, 2));
process.exit(0);
