# Portal email-code sign-in

The production portal requires a password followed by a six-digit code sent to the user's registered portal email address. A session is issued only after the code is verified. Codes expire after 10 minutes, are single-use, and allow five guesses. Code delivery is limited to five requests per account in 15 minutes. Password failures are limited to ten per account and 100 per network address in 15 minutes; successful password checks do not increase those counters.

## Release order

1. Confirm that each active portal account has a working, individually controlled email inbox. The account email is the code destination.
2. Confirm `RESEND_API_KEY` and `FROM_EMAIL` are set in Vercel Production. `FROM_EMAIL` must be an address on a Resend-verified `pambuilderscorp.com` domain or subdomain. The existing inquiry configuration can be reused; no new secret is required.
3. Apply `db/migrations/007_portal_email_codes.sql` to the production PostgreSQL database using the existing `npm run db:migrate` command before releasing the updated code. The migration only adds the challenge table and indexes.
4. Deploy the updated app after the migration. Sign in with a real staff account, confirm the code arrives in that account's inbox, verify it, then sign out and confirm the old session cannot be reused. Repeat for the admin account.

If email delivery fails, sign-in stops without creating a session. Check the Resend domain status, sender address, API key, and Vercel function logs. Do not log or share verification codes.

## Account recovery

The owner should designate who may approve recovery and who holds production database access, record their contact methods outside the portal, and create a second named admin with a separate company inbox. The second admin should sign in and verify code delivery before the sole existing admin loses access. Never share an admin account or store recovery passwords in this repository.

For a staff member who loses mailbox access, a signed-in admin verifies identity in person or through a pre-existing company contact channel, then updates that person's account email in **Users** to a confirmed, individually controlled company inbox. Changing an email or password revokes the person's sessions and pending codes. The person signs in with their password and receives a code at the new address. The admin records who approved the change, who performed it, the date, and the affected account in the company's private support log.

If every admin is locked out, recovery is an owner-approved, offline database operation by the designated database custodian. The owner verifies the admin's identity using a pre-existing channel and approves a one-time change to the admin account's email and password. The custodian confirms the target account ID and role, updates its email and bcrypt password hash in one database transaction, and deletes that account's sessions, pending login challenges, and temporary sign-in counters. The custodian records the approval and action in the private support log without recording the password or code. The admin then signs in with the new password and a code delivered to the confirmed inbox, changes the temporary password, and checks that old sessions no longer work. This procedure does not disable the email-code step or add a web-accessible bypass. Keep a current database backup and rehearse the procedure with a non-production account before relying on it.

Email codes are an extra sign-in check, but they are weaker than authenticator apps or passkeys and should not be described as phishing-resistant MFA.
