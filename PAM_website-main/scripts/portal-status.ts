import { Pool } from 'pg';
import { compare } from 'bcryptjs';
import { userInput } from '../server/portal/validation.js';
import { approvedProjects } from '../src/app/website/approvedProjects.js';
import { isSampleProject } from '../src/app/website/publicContent.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is missing from .env.');
let parsed: URL;
try { parsed = new URL(connectionString); }
catch { throw new Error('DATABASE_URL is not a valid URL.'); }
if (!['postgres:', 'postgresql:'].includes(parsed.protocol) ||
    parsed.hostname.toUpperCase() === 'HOST' ||
    parsed.username.toUpperCase() === 'USER') {
  throw new Error('DATABASE_URL still contains a placeholder or is not PostgreSQL.');
}
const credentialsValid = userInput.safeParse({
  name: process.env.PORTAL_ADMIN_NAME,
  email: process.env.PORTAL_ADMIN_EMAIL,
  password: process.env.PORTAL_ADMIN_PASSWORD,
  role: 'admin',
  status: 'active',
}).success;
console.log(`Local admin setup fields valid: ${credentialsValid}`);

const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 10000 });
try {
  const tables = (await pool.query(`SELECT
    to_regclass('public.users') IS NOT NULL AS users,
    to_regclass('public.portal_sessions') IS NOT NULL AS sessions,
    to_regclass('public.website_content') IS NOT NULL AS content,
    to_regclass('public.contact_rate_limits') IS NOT NULL AS contact_limits,
    to_regclass('public.portal_migrations') IS NOT NULL AS migrations`)).rows[0];
  console.log('Database connection: successful');
  const tableNames = (await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name")).rows.map((row) => row.table_name);
  console.log(`Public tables: ${tableNames.join(', ') || 'none'}`);
  console.log(`Portal tables: users=${tables.users}, sessions=${tables.sessions}, website_content=${tables.content}`);
  console.log(`Contact rate-limit table: ${tables.contact_limits}`);
  if (tables.contact_limits) {
    const count = (await pool.query('SELECT count(*)::int AS total FROM contact_rate_limits')).rows[0].total;
    console.log(`Contact rate-limit rows: ${count}`);
  }
  if (tables.users) {
    const counts = (await pool.query(`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE role='admin' AND status='active')::int AS active_admins,
      count(*) FILTER (WHERE lower(email) IN
        ('admin@pambuilders.com','pm@pambuilders.com','site@pambuilders.com'))::int AS legacy_demo_emails
      FROM users`)).rows[0];
    console.log(`Portal users: ${counts.total}; active admins: ${counts.active_admins}; legacy demo emails: ${counts.legacy_demo_emails}`);
    if (credentialsValid) {
      const account = (await pool.query(
        "SELECT password_hash FROM users WHERE lower(email)=lower($1) AND role='admin' AND status='active'",
        [process.env.PORTAL_ADMIN_EMAIL],
      )).rows[0];
      console.log(`Configured admin password matches: ${!!account && await compare(process.env.PORTAL_ADMIN_PASSWORD!, account.password_hash)}`);
    }
  }
  if (tables.content) {
    const row = (await pool.query('SELECT content FROM website_content WHERE id=1')).rows[0];
    const projects = row?.content?.projects;
    if (Array.isArray(projects)) {
      const approved = new Set(approvedProjects.map((project) => project.id));
      console.log(`Website projects: ${projects.length}; approved IDs: ${projects.filter((project: {id: string}) => approved.has(project.id)).length}; untouched samples: ${projects.filter(isSampleProject).length}`);
    } else console.log('Website projects: content row missing or invalid');
  }
  if (tables.migrations) {
    const result = await pool.query('SELECT name FROM portal_migrations ORDER BY name');
    console.log(`Recorded migrations: ${result.rows.map((row) => row.name).join(', ') || 'none'}`);
  }
} catch (error) {
  console.error(`Database status failed (${(error as { code?: string }).code ?? 'connection or query error'}). Connection details were not printed.`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
