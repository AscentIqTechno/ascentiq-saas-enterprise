import { connectDB } from './config/db.js';
import mongoose from 'mongoose';

await connectDB();

const HrmsUser = mongoose.connection.db.collection('hrmsusers');
const Tenant = mongoose.connection.db.collection('tenants');
const Sub = mongoose.connection.db.collection('subscriptions');

const user = await HrmsUser.findOne({ email: 'hr-1791099442@acme.com' });
if (user) {
  await Sub.deleteMany({ tenantId: user.tenantId });
  await Tenant.deleteOne({ _id: user.tenantId });
  await HrmsUser.deleteOne({ _id: user._id });
  console.log('✅ Deleted user + tenant + subscriptions for:', user.email);
} else {
  console.log('ℹ️  User not found');
}

process.exit(0);
