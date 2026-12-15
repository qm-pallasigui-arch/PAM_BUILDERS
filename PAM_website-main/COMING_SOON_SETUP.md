# Coming-soon page and private preview

The public landing page is `/coming-soon`. Its HTML, CSS, and transparent PAM logo are served independently of React, the portal, analytics, and email configuration. It works without JavaScript. It contains the approved company email and does not promise a launch date.

`middleware.ts` sits in `PAM_website-main`, beside `package.json` and `vercel.json`, using [Vercel's framework-independent middleware convention](https://vercel.com/docs/routing-middleware/js-reference). The Vercel project Root Directory must point at this folder. No Next.js migration or new hosting service is needed.

## Activate on Vercel

The code is prepared locally. Nothing has been deployed, and no DNS settings were changed.

After the owner approves deployment:

1. In the Vercel project's environment variables, set `COMING_SOON_ENABLED=true` and `PREVIEW_ACCESS_SECRET` to a unique, random secret of at least 32 characters (maximum 256). Apply the variables to Production and any Preview environments you want gated. Never use a `VITE_` prefix.
2. Generate the secret locally, for example:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. Save it in your password manager and Vercel, not in source code, a commit, or a shared message.
4. Deploy the reviewed changes. Vercel middleware defaults to **enabled** unless `COMING_SOON_ENABLED` is exactly `false`; a missing/short secret keeps the public gate closed and disables preview access.
5. Confirm a private/incognito visit to both your configured apex domain and `www.pambuilderscorp.com` reaches `/coming-soon`. Keep the existing Squarespace domain registration and Vercel DNS configuration.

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

- Public page requests, including direct portal URLs, the SPA entry HTML, and app bundles, redirect to `/coming-soon` with a temporary 303 response. There is no broad asset-extension exception.
- Only the landing page, its stylesheet, and its logo remain public. A trailing slash is normalized without a redirect loop.
- Unauthorized APIs and write requests return a JSON 503 instead of redirecting submissions into HTML.
- Preview-dependent responses are not cached. Responses include `noindex, nofollow, noarchive`; `/robots.txt` disallows crawling during the gate. These controls do not remove pages already indexed or downloaded before activation.
- The gate protects new HTTP requests. It does not erase a page already open in someone's browser, and it is not a replacement for staff authentication.

## Local preview

With no coming-soon variables set, ordinary Vite development remains open. `/coming-soon` is still available for visual review.

To test the gate locally, put `COMING_SOON_ENABLED=true` and your local-only `PREVIEW_ACCESS_SECRET` in an ignored `.env.local`, then restart `npm run dev:demo`. Open `http://127.0.0.1:5174/?preview=YOUR_LOCAL_SECRET`. A separate HttpOnly local cookie supports loopback HTTP; deployed cookies require HTTPS. Do not expose the Vite development server publicly.

The local plugin also supports `vite preview` for testing the built files. It reads secrets only in the server configuration and never injects them into the browser. See [Vite's server middleware hooks](https://vite.dev/guide/api-plugin.html#configureserver).

## Launch later

Set `COMING_SOON_ENABLED=false` in the appropriate Vercel environment and redeploy after approval. Normal routes, app assets, APIs, and the original robots policy return. Remove the preview secret when it is no longer needed. The standalone coming-soon page remains accessible directly and is marked noindex.

Before launch, complete the separately deferred email/database configuration and real delivery/reply test in `CONTACT_BOOKING_SETUP.md`. The current host build still uses portal demo mode; this change does not configure production staff accounts or a database.

## Verification

Run `npm run typecheck`, `npm test`, and `npm run build:demo`. Tests cover redirect allowlists, secret removal, cookie security flags, tampering, expiry, rotation, cross-host rejection, missing configuration, public API blocking, robots behavior, local HTTP isolation, and disabling the gate. Live Vercel routing and domain behavior must be checked after an approved deployment.

Local verification completed: TypeScript passed, all 54 tests passed, and the demo production build passed. Chromium checks against the built files passed at 320, 390, and 1440 pixels, including keyboard navigation, JavaScript-disabled rendering, blocked app assets/APIs, secret-to-cookie exchange, a separate public visitor, and logout. No real preview secret was used or saved during these checks.
