import { Pool } from 'pg';
import { bootstrapAdmin } from '../server/portal/setup.js';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in the local .env file first.');
if (!process.env.PORTAL_ADMIN_NAME || !process.env.PORTAL_ADMIN_EMAIL || !process.env.PORTAL_ADMIN_PASSWORD) {
  throw new Error('Set PORTAL_ADMIN_NAME, PORTAL_ADMIN_EMAIL and PORTAL_ADMIN_PASSWORD in the local .env file first.');
}
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  const result = await bootstrapAdmin(pool, {
    name: process.env.PORTAL_ADMIN_NAME,
    email: process.env.PORTAL_ADMIN_EMAIL,
    password: process.env.PORTAL_ADMIN_PASSWORD,
  });
  console.log(`Created portal admin ${result.email} (user ${result.id}).`);
} finally {
  await pool.end();
}
