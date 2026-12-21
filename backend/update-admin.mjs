import mongoose from 'mongoose';
import { User } from './models/core/User.js';

const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.DB_URI;
if (!uri) { console.log('✗ No Mongo URI'); process.exit(1); }
await mongoose.connect(uri);

const oldEmail = 'ascentiqtechno@gmail.com';
const newEmail = 'ascentiqtechno@gmail.com';

const existingNew = await User.findOne({ email: newEmail }).select('email').lean();
if (existingNew) {
  console.log('⚠ Already exists with', newEmail, '— aborting');
  await mongoose.disconnect();
  process.exit(0);
}

const doc = await User.findOneAndUpdate(
  { email: oldEmail },
  { $set: { email: newEmail } },
  { new: true }
).select('email name platformRole isActive').lean();

if (!doc) {
  console.log('✗ No user found with', oldEmail);
} else {
  console.log('✓ Updated Super Admin email:');
  console.log('  old:', oldEmail);
  console.log('  new:', doc.email);
  console.log('  name:', doc.name);
  console.log('  role:', doc.platformRole);
  console.log('  active:', doc.isActive);
}

const check = await User.findOne({ email: newEmail }).select('email name platformRole isActive').lean();
console.log('verify:', check);

await mongoose.disconnect();
