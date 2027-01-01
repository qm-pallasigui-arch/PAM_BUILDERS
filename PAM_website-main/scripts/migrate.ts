import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL in .env first.');
const pool = new Pool({connectionString:process.env.DATABASE_URL});
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(72641006)');
  await client.query('CREATE TABLE IF NOT EXISTS portal_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
  const applied = await client.query("SELECT name FROM portal_migrations WHERE name='002_portal_backend'");
  if (!applied.rows.length) {
    const existing = await client.query("SELECT to_regclass('public.users') AS users, to_regclass('public.portal_sessions') AS sessions");
    if (!existing.rows[0].users) await client.query(await readFile(new URL('../db/schema.sql',import.meta.url),'utf8'));
    else if (!existing.rows[0].sessions) await client.query(await readFile(new URL('../db/migrations/002_portal_backend.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('002_portal_backend')");
  }
  const management = await client.query("SELECT name FROM portal_migrations WHERE name='003_project_management'");
  if (!management.rows.length) {
    await client.query(await readFile(new URL('../db/migrations/003_project_management.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('003_project_management')");
  }
  const approvals = await client.query("SELECT name FROM portal_migrations WHERE name='004_approvals'");
  if (!approvals.rows.length) {
    await client.query(await readFile(new URL('../db/migrations/004_approvals.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('004_approvals')");
  }
  const contact = await client.query("SELECT name FROM portal_migrations WHERE name='005_contact_rate_limits'");
  if (!contact.rows.length) {
    await client.query(await readFile(new URL('../db/migrations/005_contact_rate_limits.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('005_contact_rate_limits')");
  }
  const attachments = await client.query("SELECT name FROM portal_migrations WHERE name='006_contact_attachment_uploads'");
  if (!attachments.rows.length) {
    await client.query(await readFile(new URL('../db/migrations/006_contact_attachment_uploads.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('006_contact_attachment_uploads')");
  }
  const emailCodes = await client.query("SELECT name FROM portal_migrations WHERE name='007_portal_email_codes'");
  if (!emailCodes.rows.length) {
    await client.query(await readFile(new URL('../db/migrations/007_portal_email_codes.sql',import.meta.url),'utf8'));
    await client.query("INSERT INTO portal_migrations(name) VALUES('007_portal_email_codes')");
  }
  await client.query('COMMIT');
  console.log('Portal schema is up to date.');
} catch (error) { await client.query('ROLLBACK'); throw error; }
finally { client.release(); await pool.end(); }
