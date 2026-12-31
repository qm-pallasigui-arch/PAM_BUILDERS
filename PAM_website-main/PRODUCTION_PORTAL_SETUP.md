# Production staff portal setup

This branch configures Vercel to use `npm run build`, which calls the PostgreSQL-backed portal API. The `build:demo` command remains for local demonstrations only. The old demo emails and passwords are not production credentials. The live deployment will continue showing the demo until this branch is deployed.

## Prepare the production database before deploying this build

1. Back up the PostgreSQL database currently used by the contact form. Use its existing `DATABASE_URL`; do not replace it with a different database. Confirm the database user can create portal tables.
2. On a trusted local machine, create an ignored `.env` in `PAM_website-main` from `.env.example`. Set `DATABASE_URL`, `PORTAL_ADMIN_NAME`, `PORTAL_ADMIN_EMAIL`, and a unique `PORTAL_ADMIN_PASSWORD` of at least 12 characters and at most 72 UTF-8 bytes. Use `admin@pambuilderscorp.com` for the email unless the owner chooses another company mailbox. This portal password is separate from the Google Workspace mailbox password. Do not share it in chat or commit `.env`.
3. Run `npm run db:migrate`. This creates the portal tables and records migrations. It does **not** insert staff users.
4. Run `npm run db:import-approved-projects`. It replaces only an empty or unchanged sample project list with the 12 approved projects and preserves contact and other website content. It refuses to overwrite custom project content.
5. Run `npm run db:bootstrap-admin`. It creates one active admin account with a bcrypt password hash. It refuses to run if any users already exist, so a previously seeded portal needs account review and credential rotation instead of another seed. Never run `npm run db:seed` against production: that command inserts sample users and projects.
6. Set `SESSION_SECRET` in Vercel Production to a random value of at least 32 characters. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Keep `DATABASE_URL` configured in Production. Do not prefix either variable with `VITE_`. `BLOB_READ_WRITE_TOKEN` is needed only for portal photo uploads.

The `PORTAL_ADMIN_*` variables are used by the one-time local command and are **not** Vercel runtime variables. Remove the password from the local `.env` after the admin is created, or store it in an approved password manager. A later change to the environment variable does not rotate an existing account password; an authenticated admin can change users in the portal.

## Release check

After the branch is reviewed and deployed, open `/portal/login` in a private browser window. The demo credential panel must be absent. Sign in with the new company account, reload to confirm the session persists, visit the Users page, then sign out. Check that the 12 approved projects appear on the public site and that inquiries still send. Test a wrong password and confirm it is rejected. If the API returns an error, inspect Vercel function logs without copying secrets into chat.

The login currently uses an eight-hour, HttpOnly, SameSite=Strict session cookie and rate limits failed attempts in PostgreSQL. Staff photo uploads require a separate private Blob configuration. No production database change or Vercel deployment is performed by committing this setup.
