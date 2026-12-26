import mongoose from 'mongoose';
import { env } from './config/env.js';
import { User } from './models/core/User.js';
import { Tenant } from './models/core/Tenant.js';

await mongoose.connect(env.mongoUri);
const email = 'profile-test-1790970262@example.com';
const user = await User.findOne({ email });

if (!user) { console.log('User not found'); process.exit(1); }

const tenant = await Tenant.findById(user.activeTenantId);
console.log('Tenant Name:', tenant?.name);
console.log('Active Apps:', JSON.stringify(tenant?.activeApps, null, 2));

await mongoose.disconnect();
