import { hash } from 'bcryptjs';
import { transaction, type Database } from './db.js';
import { userInput } from './validation.js';
import { approvedProjects } from '../../src/app/website/approvedProjects.js';
import { isSampleProject } from '../../src/app/website/publicContent.js';

export async function bootstrapAdmin(db: Database, input: { name: string; email: string; password: string }) {
  const admin = userInput.parse({ ...input, role: 'admin', status: 'active' });
  if (['admin123', 'pm123', 'site123'].includes(admin.password.toLowerCase())) {
    throw new Error('Choose a unique password; demo passwords are not allowed.');
  }
  const passwordHash = await hash(admin.password, 12);
  return transaction(db, async (client) => {
    await client.query('SELECT pg_advisory_xact_lock(72641006)');
    if ((await client.query('SELECT id FROM users LIMIT 1')).rows.length) {
      throw new Error('Portal users already exist. No account was created; review existing users before changing credentials.');
    }
    const result = await client.query(
      "INSERT INTO users(name,email,password_hash,role,status) VALUES($1,$2,$3,'admin','active') RETURNING id,email",
      [admin.name, admin.email, passwordHash],
    );
    return result.rows[0] as { id: number; email: string };
  });
}

export async function importApprovedProjects(db: Database) {
  return transaction(db, async (client) => {
    await client.query('SELECT pg_advisory_xact_lock(72641006)');
    const row = (await client.query('SELECT content FROM website_content WHERE id=1 FOR UPDATE')).rows[0];
    if (!row || !Array.isArray(row.content?.projects)) {
      throw new Error('Website content is missing or invalid. No projects were changed.');
    }
    const existing = row.content.projects;
    const approvedIds = new Set(approvedProjects.map((project) => project.id));
    if (existing.length === approvedProjects.length && existing.every((project: { id: string }) => approvedIds.has(project.id))) {
      return { changed: false, count: existing.length };
    }
    if (!existing.every(isSampleProject)) {
      throw new Error('Website content has non-sample projects. No projects were changed; review them before importing.');
    }
    await client.query('UPDATE website_content SET content=$1 WHERE id=1', [
      JSON.stringify({ ...row.content, projects: approvedProjects }),
    ]);
    return { changed: true, count: approvedProjects.length };
  });
}
