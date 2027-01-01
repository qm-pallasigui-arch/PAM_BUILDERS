# Portal email-code sign-in

The production portal requires a password followed by a six-digit code sent to the user's registered portal email address. A session is issued only after the code is verified. Codes expire after 10 minutes, are single-use, and allow five guesses. Code delivery is limited to five requests per account in 15 minutes.

## Release order

1. Confirm that each active portal account has a working, individually controlled email inbox. The account email is the code destination.
2. Confirm `RESEND_API_KEY` and `FROM_EMAIL` are set in Vercel Production. `FROM_EMAIL` must be an address on a Resend-verified `pambuilderscorp.com` domain or subdomain. The existing inquiry configuration can be reused; no new secret is required.
3. Apply `db/migrations/007_portal_email_codes.sql` to the production PostgreSQL database using the existing `npm run db:migrate` command before releasing the updated code. The migration only adds the challenge table and indexes.
4. Deploy the updated app after the migration. Sign in with a real staff account, confirm the code arrives in that account's inbox, verify it, then sign out and confirm the old session cannot be reused. Repeat for the admin account.

If email delivery fails, sign-in stops without creating a session. Check the Resend domain status, sender address, API key, and Vercel function logs. Do not log or share verification codes.

## Account recovery

After verifying the person's identity outside the portal, a signed-in admin can update another user's account email in **Users**. Changing an account's email or password revokes its current sessions and pending codes. The user then signs in again and receives a code at the updated address. Keep a second admin account with a separate inbox so a lost admin inbox does not lock out the only administrator.

Email codes are an extra sign-in check, but they are weaker than authenticator apps or passkeys and should not be described as phishing-resistant MFA.
