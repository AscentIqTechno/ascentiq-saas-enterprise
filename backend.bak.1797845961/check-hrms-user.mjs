import { connectDB } from './config/db.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

await connectDB();

const collection = mongoose.connection.db.collection('hrmsusers');
const user = await collection.findOne({ email: 'hr-1791099442@acme.com' });

if (!user) {
  console.log('❌ User not found');
  const all = await collection.find({}).toArray();
  console.log('All HRMS users:');
  all.forEach((u) => console.log('  -', u.email));
  process.exit(0);
}

console.log('✅ User found:');
console.log('  email:', user.email);
console.log('  role:', user.role);
console.log('  isActive:', user.isActive);
console.log('  deletedAt:', user.deletedAt);
console.log('  loginAttempts:', user.loginAttempts);
console.log('  lockedUntil:', user.lockedUntil);
console.log('');
console.log('  passwordHash length:', user.passwordHash?.length);
console.log('  passwordHash preview:', user.passwordHash?.slice(0, 25) + '...');
console.log('');

const TEST_PASSWORD = 'Test123!@#';
const matches = await bcrypt.compare(TEST_PASSWORD, user.passwordHash);
console.log('  bcrypt.compare("Test123!@#"):', matches ? '✅ MATCH' : '❌ NO MATCH');

// Try common variants
const variants = ['test123!@#', 'Test123!@', 'Test123', 'Test123!@##', 'Test123!@# '];
for (const v of variants) {
  const m = await bcrypt.compare(v, user.passwordHash);
  if (m) console.log('  ⚠️  MATCHED variant:', JSON.stringify(v));
}

process.exit(0);
