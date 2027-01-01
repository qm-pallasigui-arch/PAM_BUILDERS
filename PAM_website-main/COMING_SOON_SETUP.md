# Coming-soon page and private preview

The public landing page is served at `/` for visitors without preview access and is also available at `/coming-soon`. Its HTML, CSS, and transparent PAM logo are served independently of React, the portal, analytics, and email configuration. It works without JavaScript. It contains the approved company email and does not promise a launch date.

`middleware.ts` sits in `PAM_website-main`, beside `package.json` and `vercel.json`, using [Vercel's framework-independent middleware convention](https://vercel.com/docs/routing-middleware/js-reference). The Vercel project Root Directory must point at this folder. No Next.js migration or new hosting service is needed.

## Activate on Vercel

The page and gate are deployed on Vercel. No DNS change is needed for this release.

After the owner approves deployment:

1. In the Vercel project's environment variables, set `COMING_SOON_ENABLED=true` and `PREVIEW_ACCESS_SECRET` to a unique, random secret of at least 32 characters (maximum 256). Apply the variables to Production and any Preview environments you want gated. Never use a `VITE_` prefix.
2. Generate the secret locally, for example:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Save it in your password manager and Vercel, not in source code, a commit, or a shared message.
4. Deploy the reviewed changes. Production keeps the gate **enabled** until a separately approved full-site launch, even if `COMING_SOON_ENABLED` is set to `false`. Preview and local environments can still disable it with that setting. A missing/short secret keeps the public gate closed and disables preview access.
5. Confirm a private/incognito visit to both your configured apex domain and `www.pambuilderscorp.com` shows the coming-soon content at `/`, while private preview still opens the full site. Keep the existing Squarespace domain registration and Vercel DNS configuration.

## Enter and leave private preview

Open this address yourself, replacing the placeholder with your secret:

```text
https://www.pambuilderscorp.com/?preview=YOUR_SECRET
```

For a specific page, use `/contact?preview=YOUR_SECRET`, for example. A valid key creates an eight-hour, signed, host-only, HttpOnly, Secure, SameSite=Lax cookie, then redirects to a clean URL. Other non-secret query parameters are retained. The shared secret itself is not stored in the cookie or frontend bundle. A forged cookie such as `preview=true` does not grant access.

Use the same canonical hostname throughout preview. Cookies issued for `www` do not unlock the apex domain. Preview permits the existing portal login and APIs, but does not authenticate a portal user or enable unconfigured email delivery.

To exit:

```text
https://www.pambuilderscorp.com/?preview=exit
```

Rotating the secret and deploying the new value invalidates previously issued preview cookies. Keep the preview URL private: although middleware strips its secret before rendering any page, the initial URL may still appear in browser history or infrastructure request logs. Share only the clean public URL with clients.

## Public behavior while enabled

- The public homepage is internally rewritten to the static coming-soon HTML with status 200. Other public page requests, including direct portal URLs, the SPA entry HTML, and app bundles, redirect to `/coming-soon` with a temporary 303 response. There is no broad asset-extension exception.
- Only the landing page, its stylesheet, branding assets, robots rules, and a one-page sitemap remain public. A trailing slash is normalized without a redirect loop.
- Unauthorized APIs and write requests return a JSON 503 instead of redirecting submissions into HTML.
- Responses that vary by preview cookie are not cached. Production landing-page and branding responses on the company domain permit indexing. Robots rules allow only the homepage, landing aliases, branding assets, and sitemap; private pages stay blocked. Signed preview responses, secret-exchange redirects, and non-production hosts retain `noindex, nofollow, noarchive`. These controls do not erase previously downloaded pages.
- The gate protects new HTTP requests. It does not erase a page already open in someone's browser, and it is not a replacement for staff authentication.

## Local preview

With no coming-soon variables set, ordinary Vite development remains open. `/coming-soon` is still available for visual review.

To test the gate locally, put `COMING_SOON_ENABLED=true` and your local-only `PREVIEW_ACCESS_SECRET` in an ignored `.env.local`, then restart `npm run dev:demo`. Open `http://127.0.0.1:5174/?preview=YOUR_LOCAL_SECRET`. A separate HttpOnly local cookie supports loopback HTTP; deployed cookies require HTTPS. Do not expose the Vite development server publicly.

The local plugin also supports `vite preview` for testing the built files. It reads secrets only in the server configuration and never injects them into the browser. See [Vite's server middleware hooks](https://vite.dev/guide/api-plugin.html#configureserver).

## Launch later

After owner approval, make a reviewed code change to lift the Production hold, set `COMING_SOON_ENABLED=false`, and redeploy. Normal routes, app assets, APIs, and the original robots policy then return. Remove the preview secret when it is no longer needed. The standalone coming-soon page remains accessible directly and points its canonical URL at the main homepage.

Before launch, complete the email/database configuration and real delivery/reply test in `CONTACT_BOOKING_SETUP.md`. Prepare the production staff account and approved portfolio using `PRODUCTION_PORTAL_SETUP.md` before deploying the backend build.

## Verification

Run `npm run typecheck`, `npm test`, and `npm run build:demo`. Tests cover redirect allowlists, secret removal, cookie security flags, tampering, expiry, rotation, cross-host rejection, missing configuration, public API blocking, robots behavior, local HTTP isolation, and disabling the gate. Live Vercel routing and domain behavior must be checked after an approved deployment.

Local verification completed: TypeScript passed, all 54 tests passed, and the demo production build passed. Chromium checks against the built files passed at 320, 390, and 1440 pixels, including keyboard navigation, JavaScript-disabled rendering, blocked app assets/APIs, secret-to-cookie exchange, a separate public visitor, and logout. No real preview secret was used or saved during these checks.


## Search appearance while the website is private

Keep `COMING_SOON_ENABLED=true`. On Vercel Production, middleware uses the platform's `VERCEL_ENV=production` plus an exact company-host allowlist to expose only the branded landing page for indexing. Do not manually override `VERCEL_ENV`. Preview deployment hostnames and local development remain noindex. The same public content is served to visitors and search crawlers; there is no user-agent bypass.

The landing page includes a company title, description, canonical homepage URL, absolute sharing-image URL, and WebSite/Organization structured data using only supplied company details. The sitemap contains only `https://www.pambuilderscorp.com/`. Google chooses the final title, description, and icon; metadata does not guarantee a particular search result or ranking.

`public/favicon.png` is a 192 x 192 transparent PNG, made by proportionally resizing and centering the original logo on a square canvas at the owner's request. The original logo is unchanged. Both the landing and main app reference this stable icon URL.

Local search-update verification: TypeScript, all 56 tests, the demo production build, and Chromium desktop/mobile checks passed. Checks include public homepage rendering, canonical metadata, no-JavaScript rendering, private-cookie access, API/asset blocking, logout, production-only indexing, and the one-page sitemap. Live verification and Search Console submission remain pending deployment.

After the owner approves deployment:

1. Verify the Google Search Console Domain property `pambuilderscorp.com`. If verification is needed, add the exact TXT record Search Console supplies in Squarespace DNS after owner approval; preserve existing website and email records.
2. In URL Inspection, inspect the **clean** homepage `https://www.pambuilderscorp.com/`, run Test Live URL, and request indexing. Never submit a secret preview URL.
3. Submit `https://www.pambuilderscorp.com/sitemap.xml` in Sitemaps.
4. Allow Google time to recrawl. Google documents that this may take days to weeks; inclusion and favicon display are not guaranteed.

References: [No page information](https://support.google.com/webmasters/answer/7489871), [site names](https://developers.google.com/search/docs/appearance/site-names), [favicon requirements](https://developers.google.com/search/docs/appearance/favicon-in-search), [request recrawling](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
