# Booking and inquiry setup

The existing React/Vite site uses Vercel functions, Resend for email, and PostgreSQL for persistent abuse prevention. No additional service or hosting change is required by this implementation. No deployment, DNS changes, or external database migrations were performed.

## Booking

All consultation links use `https://calendar.app.google/CJ6mY75UfPDTLRg89`, open a new tab, and include `rel="noopener noreferrer"`. Consultations are described as phone calls or in-person meetings. No iframe is used. Embedding later requires the owner's Google Calendar embed code.

## Server environment

Copy `.env.example` to a private `.env` for local work. Never put these values in frontend code or `VITE_` variables.

| Variable | Required value |
| --- | --- |
| `RESEND_API_KEY` | Sending key for the existing Resend account. |
| `FROM_EMAIL` | Owner-confirmed address on a verified `pambuilderscorp.com` domain or subdomain. No fallback sender is used. |
| `DATABASE_URL` | Existing PostgreSQL connection, including the provider's TLS settings. |
| `CONTACT_RATE_LIMIT_SECRET` | Separate random secret of at least 32 characters. Generate locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. |
| `CONTACT_SITE_ORIGIN` | Exact website origin without trailing slash. Local demo: `http://127.0.0.1:5174`. On Vercel, set the owner's approved HTTPS origin separately for each environment. |

The recipient is fixed to `admin@pambuilderscorp.com`. The visitor's validated email becomes `Reply-To`; it never becomes `From`. Old `RECEIVING_EMAIL` and `FROM_NAME` settings are no longer used. Resend must authenticate the sender's domain; a syntactically valid address alone does not establish authentication. See [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction). Obtain owner approval before any required DNS changes or paid plan changes.

The existing Vercel build remains in portal demo mode. Inquiry sending is independent of that mode and always calls the real server endpoint. Do not enter sample inquiries on a deployed, configured form unless you intend to send them.

## Local run and migration

1. Set the server variables locally. Use a local/test database for development.
2. Run `npm run db:migrate` against that database. Migration `005_contact_rate_limits` creates a separate rate-limit table and is safe to rerun. Review and obtain approval before running it against a live database.
3. Start `npm run dev:api` in one terminal and `npm run dev:demo` in another.
4. Open `http://127.0.0.1:5174/contact`. Vite proxies `/api/contact` and `/api/portal` to the API on port 3001. Vite alone cannot deliver inquiries.

Requests are limited to five attempts per client IP per ten-minute window, using an atomic database update. Honeypot submissions consume the limit but do not send. The database stores an HMAC of the IP, attempt count, and expiry; expired entries are removed on the next valid-origin submission. No inquiry content is stored there. Vercel requests use its platform-provided IP header ([Vercel request headers](https://vercel.com/docs/headers/request-headers)); local requests use the socket IP. Database/configuration failures fail closed with an error and retain the visitor's form values. Shared networks share a limit. This is basic spam protection, not a guarantee against distributed abuse.

## Owner review and real-delivery check

- Review the visibly marked draft notice at `/privacy`, particularly retention, access, providers, and privacy requests. Approve wording before publication.
- Confirm `FROM_EMAIL` is authenticated in Resend and provide a visitor test mailbox you control.
- Submit a clearly labeled test inquiry with consent. Confirm it arrives at `admin@pambuilderscorp.com` (including spam check), inspect From and Reply-To, then reply and confirm receipt at the visitor mailbox.
- A successful API result means Resend accepted the email; it does not prove inbox delivery. Keep delivery/reply testing pending until both are observed.
- Check booking availability and meeting instructions in the owner's Calendar account. Links do not create appointments automatically.
- Deployment and DNS remain subject to owner approval.

## Verification

Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run build:demo`. Automated backend tests cover all required fields, consent, header injection, HTML escaping, request size/type/origin, honeypot, provider failures, sender configuration, persistent rate limiting, expiry, and database failure. Browser checks should cover desktop/mobile links, keyboard submission, unticked consent, sending state, retained values on failure, fallback email, and success reset. Mocked email/browser tests are not real delivery tests.

## Verification record — 8 December 2026

- TypeScript: passed.
- Automated suite: 41 passed, 0 failed, including the real Resend SDK with mocked HTTP transport and PostgreSQL-compatible rate-limit/migration tests using PGlite.
- Production build and the Vercel-configured demo build: passed. Non-blocking warnings remain for bundle size and dependency comment annotations.
- Chromium browser checks: home, services, projects, about, contact, privacy, and portal login rendered at 320px, 390px, and 1440px without horizontal overflow or JavaScript page errors. All public booking anchors had the supplied URL, new-tab target, and safe rel attributes; each mobile menu included the booking action.
- Keyboard flow: required consent started unticked; missing consent and invalid mobile prevented sending; controls disabled while sending; failed sending retained values and focused the fallback-email alert; mocked success reset the form and consent.
- A booking click opened a separate tab without an opener. The supplied short URL also resolved to a Google Calendar appointment schedule during verification. No appointment was created.
- Real local Vite-to-API request returned 503 when credentials were absent, as intended. No false success was shown.
- Real email delivery and reply routing remain **unverified**: no local `.env`, Resend credentials, confirmed authenticated sender, database connection, or visitor test mailbox was available. No external database migration, deployment, or DNS change was performed.

## Changed files

| Area | Files |
| --- | --- |
| Shared booking, validation and privacy | `src/shared/inquiry.ts`, `src/app/components/BookingButton.tsx`, `src/app/pages/Privacy.tsx` |
| Public UI integration | `src/app/components/Header.tsx`, `src/app/components/Footer.tsx`, `src/app/components/WebsiteSections.tsx`, `src/app/pages/Home.tsx`, `src/app/pages/Projects.tsx`, `src/app/pages/Contact.tsx`, `src/app/routes.tsx`, `src/styles/website.css` |
| Server email and abuse prevention | `api/contact.ts`, `server/contact/handler.ts`, `server/contact/rateLimit.ts` |
| Database | `db/schema.sql`, `db/migrations/005_contact_rate_limits.sql`, `scripts/migrate.ts` |
| Local tooling and configuration | `scripts/dev-api.ts`, `vite.config.ts`, `tsconfig.json`, `.env.example` |
| Tests and documentation | `tests/contact.test.ts`, `tests/portal.test.ts`, `LOCAL_BACKEND_SETUP.md`, `CONTACT_BOOKING_SETUP.md` |

Services uses the updated shared `InquiryCTA`, so its page file did not need changes. The primary public email is now the owner-supplied address in both Contact and Footer. Existing phone and location content was retained, with no new contact details invented.
