import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { comingSoonGate } from "../server/comingSoon/gate";
import middleware from "../middleware";

const secret = "only-for-tests-".repeat(4);
const origin = "https://www.pambuilderscorp.com";
const now = 1800000000;
const settings = { enabled: true, secret };
const request = (path: string, headers?: HeadersInit, method = "GET") =>
  new Request(origin + path, { headers, method });
const run = (path: string, headers?: HeadersInit, method = "GET") =>
  comingSoonGate(request(path, headers, method), settings, now);
const previewCookie = () =>
  run("/?preview=" + secret)
    .headers.get("set-cookie")!
    .split(";")[0];

test("only the production company landing and its assets are indexable", async () => {
  const production = { ...settings, indexPublicLanding: true };
  const home = comingSoonGate(request("/"), production, now);
  assert.equal(
    home.headers.get("x-middleware-rewrite"),
    origin + "/coming-soon.html",
  );
  assert.equal(home.headers.get("x-middleware-next"), null);
  assert.equal(home.headers.get("x-robots-tag"), "index, follow");
  assert.match(home.headers.get("cache-control")!, /no-store/);
  for (const path of [
    "/coming-soon",
    "/coming-soon.html",
    "/coming-soon.css",
    "/pam-builders-logo-v2.png",
    "/favicon.png",
  ])
    assert.equal(
      comingSoonGate(request(path), production, now).headers.get(
        "x-robots-tag",
      ),
      "index, follow",
    );
  const privateHome = comingSoonGate(
    request("/", { cookie: previewCookie() }),
    production,
    now,
  );
  assert.equal(privateHome.headers.get("x-middleware-next"), "1");
  assert.match(privateHome.headers.get("x-robots-tag")!, /noindex/);
  assert.match(
    comingSoonGate(request("/?preview=" + secret), production, now).headers.get(
      "x-robots-tag",
    )!,
    /noindex/,
  );
  const robots = await comingSoonGate(
    request("/robots.txt"),
    production,
    now,
  ).text();
  assert.match(robots, /Disallow: \/\nAllow: \/\$/);
  assert.match(robots, /Allow: \/favicon\.png\$/);
  assert.doesNotMatch(
    robots,
    /Allow: \/(?:services|contact|portal|assets|api)/,
  );
  const sitemap = await comingSoonGate(
    request("/sitemap.xml"),
    production,
    now,
  ).text();
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 1);
  assert.ok(sitemap.includes(`<loc>${origin}/</loc>`));
  for (const host of ["preview.vercel.app", "localhost:5174"]) {
    const preview = comingSoonGate(
      new Request(`https://${host}/`),
      production,
      now,
    );
    assert.match(preview.headers.get("x-robots-tag")!, /noindex/);
    assert.equal(
      await comingSoonGate(
        new Request(`https://${host}/robots.txt`),
        production,
        now,
      ).text(),
      "User-agent: *\nDisallow: /\n",
    );
  }
  assert.match(
    comingSoonGate(request("/"), settings, now).headers.get("x-robots-tag")!,
    /noindex/,
  );
});

test("landing metadata describes the approved company and canonical home URL", async () => {
  const html = await readFile(
    new URL("../public/coming-soon.html", import.meta.url),
    "utf8",
  );
  assert.ok(html.includes(`<link rel="canonical" href="${origin}/"`));
  const data = JSON.parse(
    html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1],
  );
  const website = data["@graph"].find(
    (entry: any) => entry["@type"] === "WebSite",
  );
  assert.equal(website.url, origin + "/");
  assert.equal(website.name, "PAM Builders");
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  assert.match(html, /sizes="192x192" href="\/favicon\.png"/);
  const icon = await readFile(new URL("../public/favicon.png", import.meta.url));
  assert.equal(icon.readUInt32BE(16), 192);
  assert.equal(icon.readUInt32BE(20), 192);
});

test("public pages, portal, SPA shell and app assets are gated without a cookie", () => {
  for (const path of [
    "/services",
    "/projects",
    "/projects/antipolo-rest-house/01.jpg",
    "/contact?service=Renovation",
    "/portal/login",
    "/index.html",
    "/assets/app.js",
    "/assets/app.css",
    "/private.pdf",
    "/coming-soon/unrelated",
    "/%63ontact",
  ]) {
    const result = run(path);
    assert.equal(result.status, 303, path);
    assert.equal(result.headers.get("location"), origin + "/coming-soon");
    assert.match(result.headers.get("cache-control")!, /no-store/);
    assert.match(result.headers.get("x-robots-tag")!, /noindex/);
  }
});
test("only landing-page files remain public and the page does not load the app", async () => {
  for (const path of [
    "/coming-soon",
    "/coming-soon.html",
    "/coming-soon.css",
    "/pam-builders-logo-v2.png",
  ])
    assert.equal(run(path).headers.get("x-middleware-next"), "1", path);
  assert.equal(
    run("/coming-soon/").headers.get("location"),
    origin + "/coming-soon",
  );
  assert.match(
    run("/coming-soon").headers.get("content-security-policy")!,
    /default-src 'none'/,
  );
  const html = await readFile(
    new URL("../public/coming-soon.html", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(
    html,
    /<script(?! type="application\/ld\+json")|iframe|src\/main|portal\/login/,
  );
  assert.match(html, /admin@pambuilderscorp\.com/);
});
test("secret exchange cleans the URL and issues a signed, host-only HttpOnly cookie", () => {
  const result = run("/contact?service=Renovation&preview=" + secret);
  assert.equal(
    result.headers.get("location"),
    origin + "/contact?service=Renovation",
  );
  const cookie = result.headers.get("set-cookie")!;
  assert.match(cookie, /^__Host-pam-preview=v1\./);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /Max-Age=28800/);
  assert.doesNotMatch(cookie, /Domain=/);
  assert.ok(!cookie.includes(secret));
  assert.equal(result.headers.get("referrer-policy"), "no-referrer");
  assert.equal(
    run("/coming-soon?preview=" + secret).headers.get("location"),
    origin + "/",
  );
  assert.equal(
    run("//elsewhere.example/?preview=" + secret).headers.get("location"),
    origin + "//elsewhere.example/",
  );
});
test("preview permits pages and APIs but never sends the secret in responses", () => {
  const headers = { cookie: previewCookie() };
  for (const path of [
    "/",
    "/services",
    "/assets/app.js",
    "/portal/login",
    "/api/portal",
    "/api/contact",
  ]) {
    const result = run(path, headers);
    assert.equal(result.headers.get("x-middleware-next"), "1");
    assert.match(result.headers.get("cache-control")!, /no-store/);
    assert.ok(!JSON.stringify([...result.headers]).includes(secret));
  }
  assert.equal(
    run("/api/contact", headers, "POST").headers.get("x-middleware-next"),
    "1",
  );
});
test("wrong, empty, duplicate, absent and short secrets never grant access", () => {
  for (const path of [
    "/?preview=wrong",
    "/?preview=",
    "/?preview=" + secret + "&preview=" + secret,
  ])
    assert.match(run(path).headers.get("set-cookie")!, /Max-Age=0/);
  for (const missing of [undefined, "", "short"]) {
    assert.equal(
      comingSoonGate(
        request("/services"),
        { enabled: true, secret: missing },
        now,
      ).status,
      303,
    );
    assert.doesNotMatch(
      comingSoonGate(
        request("/?preview=" + secret),
        { enabled: true, secret: missing },
        now,
      ).headers.get("set-cookie")!,
      /v1\./,
    );
  }
  assert.doesNotMatch(
    run("/?preview=" + secret, undefined, "POST").headers.get("set-cookie")!,
    /v1\./,
  );
});
test("tampered, forged, expired, duplicate and cross-host cookies fail; rotation revokes sessions", () => {
  const good = previewCookie();
  for (const value of [
    "__Host-pam-preview=true",
    "__Host-pam-preview=" + secret,
    good + "x",
    good + "; " + good,
    "__Host-pam-preview=%xx",
  ])
    assert.equal(run("/services", { cookie: value }).status, 303);
  assert.equal(
    comingSoonGate(
      request("/services", { cookie: good }),
      settings,
      now + 28800,
    ).status,
    303,
  );
  assert.equal(
    comingSoonGate(
      request("/services", { cookie: good }),
      { enabled: true, secret: "new-secret".repeat(5) },
      now,
    ).status,
    303,
  );
  assert.equal(
    comingSoonGate(
      new Request("https://pambuilderscorp.com/services", {
        headers: { cookie: good },
      }),
      settings,
      now,
    ).status,
    303,
  );
});
test("exit clears preview; robots discourage indexing; APIs and write requests fail closed", async () => {
  const exit = run("/?preview=exit", { cookie: previewCookie() });
  assert.match(exit.headers.get("set-cookie")!, /Max-Age=0/);
  assert.equal(exit.headers.get("location"), origin + "/coming-soon");
  assert.equal(await run("/robots.txt").text(), "User-agent: *\nDisallow: /\n");
  for (const [path, method] of [
    ["/api/contact", "POST"],
    ["/api/portal/public-content", "GET"],
    ["/contact", "POST"],
    ["/api/contact", "OPTIONS"],
  ]) {
    const result = run(path, undefined, method);
    assert.equal(result.status, 503);
    assert.equal(result.headers.get("location"), null);
    assert.ok((await result.json()).error);
  }
  assert.equal(await run("/robots.txt", undefined, "HEAD").text(), "");
});
test("disabled gate restores normal routing and only strips obsolete preview links", () => {
  for (const path of [
    "/",
    "/contact",
    "/api/contact",
    "/assets/app.js",
    "/robots.txt",
  ]) {
    const result = comingSoonGate(request(path), { enabled: false }, now);
    assert.equal(result.headers.get("x-middleware-next"), "1");
    assert.equal(result.headers.get("x-robots-tag"), null);
  }
  assert.equal(
    comingSoonGate(
      request("/?preview=" + secret),
      { enabled: false },
      now,
    ).headers.get("location"),
    origin + "/",
  );
});
test("local testing uses a separate cookie; non-local HTTP cannot grant a bypass", () => {
  const local = comingSoonGate(
    new Request("http://127.0.0.1:5174/?preview=" + secret),
    settings,
    now,
  );
  assert.match(local.headers.get("set-cookie")!, /^pam-preview-local=/);
  const denied = comingSoonGate(
    new Request("http://example.com/?preview=" + secret),
    settings,
    now,
  );
  assert.match(denied.headers.get("set-cookie")!, /Max-Age=0/);
});
test("deployed middleware defaults to closed without environment variables", () => {
  const previous = process.env.COMING_SOON_ENABLED;
  const previousVercelEnv = process.env.VERCEL_ENV;
  try {
    delete process.env.VERCEL_ENV;
    delete process.env.COMING_SOON_ENABLED;
    assert.equal(middleware(request("/services")).status, 303);
    process.env.COMING_SOON_ENABLED = "false";
    assert.equal(
      middleware(request("/")).headers.get("x-middleware-next"),
      "1",
    );
    process.env.VERCEL_ENV = "production";
    assert.equal(middleware(request("/services")).headers.get("x-middleware-next"), "1");
    assert.equal(middleware(request("/")).headers.get("x-middleware-next"), "1");
    delete process.env.COMING_SOON_ENABLED;
    assert.equal(middleware(request("/services")).status, 303);
    assert.equal(middleware(request("/")).headers.get("x-middleware-rewrite"), origin + "/coming-soon.html");
    process.env.COMING_SOON_ENABLED = "true";
    assert.equal(middleware(request("/services")).status, 303);
  } finally {
    if (previous === undefined) delete process.env.COMING_SOON_ENABLED;
    else process.env.COMING_SOON_ENABLED = previous;
    if (previousVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previousVercelEnv;
  }
});
