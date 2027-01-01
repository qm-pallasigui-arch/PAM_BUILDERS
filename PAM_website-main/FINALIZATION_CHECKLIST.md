# Website finalization

Prepared 30 December 2026 after the approved portfolio and card-consistency work.
This is a launch checklist, not authorization to deploy or change DNS.

## 1. Review the branch preview

- Review the 12 projects and 20 approved photos on desktop and a real phone.
- Confirm cover choices, project names, gallery navigation and the Services-style cards.
- Our People stays hidden until finalized. Missing scope, dates, status and categories
  stay omitted; these are optional later content updates, not reasons to invent facts.
- Check Vercel's branch Preview build and environment. Keep the preview private while
  the public company site remains a coming-soon page.

## 2. Complete launch readiness

- Owner reviews the privacy notice, public company details and all published wording.
- Owner reported inquiry sending works. Record one final real inbox/reply test on the
  release candidate, including the authenticated From and visitor Reply-To behavior.
  Automated/mock tests do not establish inbox delivery.
- Check the Google Calendar booking flow on phone and desktop, including appointment
  availability and the agreed phone/in-person consultation wording.
- Check failed inquiry handling, retained values, consent and keyboard navigation.
  If attachments are enabled, verify their delivery and cleanup configuration.
- Production portal database setup completed 31 December 2026: schema migrated,
  one active company admin created, and 12 approved projects imported. Verification
  found no demo users or sample website projects; the contact rate-limit table kept
  its original row. Confirm the Vercel Production `SESSION_SECRET` before deploying
  the backend build, then test the live login and session. See
  `PRODUCTION_PORTAL_SETUP.md`.
- Prepare full-site SEO before opening the site: page metadata/canonical URLs and a
  sitemap covering approved public pages. The current sitemap is served by the
  coming-soon gate and contains only the homepage; that handler is bypassed when the
  gate is disabled. Verify a real XML sitemap still exists after launch.
- Keep private portal/API routes excluded from indexing. Verify logo/favicon and
  social-sharing previews. Review image transfer sizes and the existing bundle-size
  build warning as part of the performance pass.

## 3. Approved production release

- Obtain owner approval of the release candidate and launch timing.
- Merge the reviewed branch to `main` when approved. A configured Vercel Git integration
  may deploy automatically on merge; verify its Production settings beforehand.
- Keep the coming-soon gate enabled until the owner approves opening the full site.
  For that launch, remove the Production hold in middleware as an approved code change,
  set `COMING_SOON_ENABLED=false` in Production, and redeploy.
- Check the canonical HTTPS domain, navigation, direct project links, images, inquiry
  delivery, booking links, robots rules and XML sitemap from a clean browser session.
- Keep the previous deployment available as a rollback target. No DNS change is
  required merely to publish these application changes.

## 4. Handoff and follow-up

- Submit the final sitemap in the existing Search Console property after launch.
- Review indexing and inquiry failures after launch; do not promise an indexing date.
- Record ownership of Vercel, the domain, Resend and Google Workspace, and document
  who updates project content and receives inquiries. Keep credentials in approved
  secret storage, not this repository.
- Finalize team profiles and richer project descriptions later when approved.

## Verification already completed locally

- TypeScript, the production build and `build:demo` pass; existing dependency-comment and bundle warnings remain.
- Automated suite: 69 passing tests, with the portal suite rechecked after the public
  location assertion was added (19 passing).
- Browser checks: all 20 photos, 12 project cards, keyboard photo viewer, failure
  fallback, safe original-photo links and responsive layouts at 320–1440 px.
- Latest card update: matching Services styles, arrow links, keyboard navigation,
  hidden Our People section and homepage cards checked at 320, 390 and 1440 px.

No live deployment, database update, DNS change or new real email test was performed
as part of this portfolio work.
