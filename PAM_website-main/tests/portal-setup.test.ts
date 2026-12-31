import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { compare } from 'bcryptjs';
import { PGlite } from '@electric-sql/pglite';
import { bootstrapAdmin, importApprovedProjects } from '../server/portal/setup.js';
import type { Database } from '../server/portal/db.js';
import { approvedProjects } from '../src/app/website/approvedProjects.js';

test('production setup creates one hashed admin and imports only the approved portfolio', async () => {
  const pg = new PGlite();
  const db: Database = {
    query: async (sql, values) => {
      const result = await pg.query(sql, values);
      return { rows: result.rows, rowCount: result.affectedRows };
    },
    connect: async () => ({ ...db, release: () => {} }),
  };
  try {
    await pg.exec(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
    for (const name of [
      '003_project_management',
      '004_approvals',
      '005_contact_rate_limits',
      '006_contact_attachment_uploads',
    ]) {
      await pg.exec(await readFile(new URL(`../db/migrations/${name}.sql`, import.meta.url), 'utf8'));
    }
    const before = (await db.query('SELECT content FROM website_content WHERE id=1')).rows[0].content;
    await assert.rejects(
      bootstrapAdmin(db, { name: 'PAM Admin', email: 'admin@pambuilderscorp.com', password: 'admin123' }),
      /too small|unique password/i,
    );
    const admin = await bootstrapAdmin(db, {
      name: 'PAM Admin',
      email: 'Admin@PAMBuildersCorp.com',
      password: 'test-only-long-password-123',
    });
    assert.equal(admin.email, 'admin@pambuilderscorp.com');
    const user = (await db.query('SELECT email,password_hash,role,status FROM users')).rows[0];
    assert.equal(user.role, 'admin');
    assert.equal(user.status, 'active');
    assert.ok(await compare('test-only-long-password-123', user.password_hash));
    assert.notEqual(user.password_hash, 'test-only-long-password-123');
    await assert.rejects(
      bootstrapAdmin(db, { name: 'Another Admin', email: 'other@example.com', password: 'test-only-long-password-123' }),
      /already exist/i,
    );
    assert.equal((await db.query('SELECT id FROM users')).rows.length, 1);

    assert.deepEqual(await importApprovedProjects(db), { changed: true, count: 12 });
    const content = (await db.query('SELECT content FROM website_content WHERE id=1')).rows[0].content;
    assert.deepEqual(content.projects, JSON.parse(JSON.stringify(approvedProjects)));
    assert.deepEqual(content.contact, before.contact);
    assert.deepEqual(content.leadership, before.leadership);
    assert.deepEqual(await importApprovedProjects(db), { changed: false, count: 12 });

    await db.query('UPDATE website_content SET content=$1 WHERE id=1', [
      JSON.stringify({ ...content, projects: [{ id: 'custom-project', title: 'Keep this project' }] }),
    ]);
    await assert.rejects(importApprovedProjects(db), /non-sample projects/i);
    assert.equal((await db.query('SELECT content FROM website_content WHERE id=1')).rows[0].content.projects[0].id, 'custom-project');
  } finally {
    await pg.close();
  }
});
