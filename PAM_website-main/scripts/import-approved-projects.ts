import { Pool } from 'pg';
import { importApprovedProjects } from '../server/portal/setup.js';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in the local .env file first.');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  const result = await importApprovedProjects(pool);
  console.log(result.changed
    ? `Imported ${result.count} approved website projects; other website content was preserved.`
    : `Approved website projects already exist (${result.count}); no changes made.`);
} finally {
  await pool.end();
}
