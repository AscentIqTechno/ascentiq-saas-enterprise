import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

const DRY_RUN = process.argv.includes('--dry-run');
const DELETE_SOURCE = process.argv.includes('--delete-source');

const TENANT_COLLECTIONS_BY_TENANTID = [
  'employees', 'departments', 'attendances', 'leaverequests',
  'regularisationrequests', 'payrolls', 'salaryslips', 'hrmsusers', 'hrmssettings',
  'leads', 'followups', 'followusers', 'reminders',
  'projects', 'issues', 'sprints', 'jirausers',
  'builderusers', 'buildersites', 'pages', 'sitetemplates',
  'file_metadata', 'tenant_settings',
];

function buildTenantUri(tenantId) {
  const m = env.mongoUri.match(/^(mongodb(?:\+srv)?:\/\/[^/]+)\/([^?]*)(\?.*)?$/);
  if (!m) return env.mongoUri;
  const [, prefix, , query = ''] = m;
  return `${prefix}/ascentiq_t_${String(tenantId)}${query}`;
}

async function run() {
  await mongoose.connect(env.mongoUri);
  const sourceDb = mongoose.connection.db;

  const tenants = await sourceDb.collection('tenants').find({}).toArray();
  console.log(`Found ${tenants.length} tenants (incl. soft-deleted). DRY_RUN=${DRY_RUN}`);

  const allSites = await sourceDb.collection('sites').find({ tenantId: { $ne: null } }).toArray();

  for (const tenant of tenants) {
    const tid = String(tenant._id);
    const targetUri = buildTenantUri(tid);
    console.log(`\n=== Tenant ${tenant.slug} (${tid})${tenant.deletedAt ? ' [DELETED]' : ''} ===`);

    const conn = mongoose.createConnection(targetUri, { serverSelectionTimeoutMS: 10000 });
    await conn.asPromise();
    const targetDb = conn.db;

    let moved = 0;

    for (const col of TENANT_COLLECTIONS_BY_TENANTID) {
      const docs = await sourceDb.collection(col).find({ tenantId: tenant._id }).toArray();
      if (!docs.length) continue;
      console.log(`  ${col}: ${docs.length} docs`);
      moved += docs.length;
      if (!DRY_RUN) {
        for (const doc of docs) {
          await targetDb.collection(col).replaceOne({ _id: doc._id }, doc, { upsert: true });
        }
        if (DELETE_SOURCE) await sourceDb.collection(col).deleteMany({ tenantId: tenant._id });
      }
    }

    const tenantSites = allSites.filter(s => String(s.tenantId) === tid);
    if (tenantSites.length) {
      console.log(`  sites: ${tenantSites.length} docs`);
      moved += tenantSites.length;
      if (!DRY_RUN) {
        for (const doc of tenantSites) {
          await targetDb.collection('sites').replaceOne({ _id: doc._id }, doc, { upsert: true });
        }
        if (DELETE_SOURCE) await sourceDb.collection('sites').deleteMany({ tenantId: tenant._id });
      }
    }

    const siteIds = tenantSites.map(s => s._id);
    if (siteIds.length) {
      const versions = await sourceDb.collection('buildersiteversions').find({ siteId: { $in: siteIds } }).toArray();
      if (versions.length) {
        console.log(`  buildersiteversions: ${versions.length} docs`);
        moved += versions.length;
        if (!DRY_RUN) {
          for (const doc of versions) {
            await targetDb.collection('buildersiteversions').replaceOne({ _id: doc._id }, doc, { upsert: true });
          }
          if (DELETE_SOURCE) await sourceDb.collection('buildersiteversions').deleteMany({ siteId: { $in: siteIds } });
        }
      }
    }

    if (!DRY_RUN && moved > 0) {
      await sourceDb.collection('tenants').updateOne(
        { _id: tenant._id },
        { $set: { dbMode: tenant.dbMode || 'platform', dbStatus: 'ready' } }
      );
    }

    await conn.close();
  }

  console.log('\nMigration complete.');
  await mongoose.disconnect();
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
