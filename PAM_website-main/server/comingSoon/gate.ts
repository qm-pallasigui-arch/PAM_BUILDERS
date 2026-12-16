import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { next, rewrite } from "@vercel/functions";

const PREVIEW_SECONDS = 8 * 60 * 60;
const PUBLIC_FILES = new Set([
  "/coming-soon",
  "/coming-soon.html",
  "/coming-soon.css",
  "/pam-builders-logo-v2.png",
  "/favicon.png",
]);
const PRIVATE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Referrer-Policy": "no-referrer",
  Vary: "Cookie",
};
const digest = (value: string) => createHash("sha256").update(value).digest();
const signature = (payload: string, origin: string, secret: string) =>
  createHmac("sha256", secret)
    .update(`pam-preview|${origin}|${payload}`)
    .digest("hex");
const cookieName = (secure: boolean) =>
  secure ? "__Host-pam-preview" : "pam-preview-local";
function cookie(value: string, secure: boolean, maxAge = PREVIEW_SECONDS) {
  return `${cookieName(secure)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}
function validCookie(
  request: Request,
  origin: string,
  secret: string,
  now: number,
  secure: boolean,
) {
  const entries = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.startsWith(`${cookieName(secure)}=`));
  if (entries.length !== 1) return false;
  const token = entries[0].slice(cookieName(secure).length + 1);
  if (token.length > 200) return false;
  const [version, expires, nonce, mac, extra] = token.split(".");
  if (
    version !== "v1" ||
    !/^\d{10}$/.test(expires ?? "") ||
    !/^[a-f0-9]{32}$/.test(nonce ?? "") ||
    !/^[a-f0-9]{64}$/.test(mac ?? "") ||
    extra !== undefined
  )
    return false;
  if (Number(expires) <= now || Number(expires) > now + PREVIEW_SECONDS)
    return false;
  return timingSafeEqual(
    Buffer.from(mac, "hex"),
    Buffer.from(
      signature(`${version}.${expires}.${nonce}`, origin, secret),
      "hex",
    ),
  );
}

export interface ComingSoonSettings {
  enabled: boolean;
  secret?: string;
  indexPublicLanding?: boolean;
}

export function comingSoonGate(
  request: Request,
  settings: ComingSoonSettings,
  now = Math.floor(Date.now() / 1000),
): Response {
  const url = new URL(request.url);
  const read = request.method === "GET" || request.method === "HEAD";
  const secure = url.protocol === "https:";
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const secret = settings.secret ?? "";
  const indexable =
    settings.indexPublicLanding === true &&
    secure &&
    ["www.pambuilderscorp.com", "pambuilderscorp.com"].includes(url.hostname);
  const publicHeaders = {
    ...PRIVATE_HEADERS,
    "X-Robots-Tag": indexable
      ? "index, follow"
      : PRIVATE_HEADERS["X-Robots-Tag"],
  };
  const pageHeaders = {
    ...publicHeaders,
    "Content-Security-Policy":
      "default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  };
  const configured =
    secret.length >= 32 && secret.length <= 256 && secret.trim() === secret;
  const redirect = (destination: URL, setCookie?: string) =>
    new Response(null, {
      status: 303,
      headers: {
        ...PRIVATE_HEADERS,
        Location: destination.toString(),
        ...(setCookie ? { "Set-Cookie": setCookie } : {}),
      },
    });
  const landing = new URL("/coming-soon", url.origin);

  // Exchange the secret before serving any HTML, scripts, analytics or outbound links.
  if (url.searchParams.has("preview")) {
    const candidates = url.searchParams.getAll("preview");
    const candidate = candidates[0];
    const cleaned = new URL(url);
    cleaned.searchParams.delete("preview");
    if (!settings.enabled) return redirect(cleaned, cookie("", secure, 0));
    if (candidate === "exit") return redirect(landing, cookie("", secure, 0));
    if (
      read &&
      (secure || local) &&
      configured &&
      candidates.length === 1 &&
      candidate.length <= 256 &&
      timingSafeEqual(digest(candidate), digest(secret))
    ) {
      const payload = `v1.${now + PREVIEW_SECONDS}.${randomBytes(16).toString("hex")}`;
      if (
        ["/coming-soon", "/coming-soon/", "/coming-soon.html"].includes(
          cleaned.pathname,
        )
      )
        cleaned.pathname = "/";
      return redirect(
        cleaned,
        cookie(`${payload}.${signature(payload, url.origin, secret)}`, secure),
      );
    }
    return redirect(landing, cookie("", secure, 0));
  }

  if (!settings.enabled) return next();
  if (url.pathname === "/robots.txt" && read)
    return new Response(
      request.method === "HEAD"
        ? null
        : indexable
          ? "User-agent: *\nDisallow: /\nAllow: /$\nAllow: /coming-soon$\nAllow: /coming-soon.html$\nAllow: /coming-soon.css$\nAllow: /pam-builders-logo-v2.png$\nAllow: /favicon.png$\nAllow: /sitemap.xml$\nSitemap: https://www.pambuilderscorp.com/sitemap.xml\n"
          : "User-agent: *\nDisallow: /\n",
      {
        headers: {
          ...PRIVATE_HEADERS,
          "Content-Type": "text/plain; charset=utf-8",
        },
      },
    );
  if (url.pathname === "/sitemap.xml" && read)
    return new Response(
      request.method === "HEAD"
        ? null
        : '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.pambuilderscorp.com/</loc></url></urlset>',
      {
        headers: {
          ...publicHeaders,
          "Content-Type": "application/xml; charset=utf-8",
        },
      },
    );
  if (url.pathname === "/coming-soon/" && read) return redirect(landing);
  if (PUBLIC_FILES.has(url.pathname) && read) {
    const page =
      url.pathname === "/coming-soon" || url.pathname === "/coming-soon.html";
    return next({
      headers: {
        ...(page ? pageHeaders : publicHeaders),
      },
    });
  }
  if (
    (secure || local) &&
    configured &&
    validCookie(request, url.origin, secret, now, secure)
  )
    return next({ headers: PRIVATE_HEADERS });
  // Serve the public landing at the canonical home URL. Signed previews still load the app.
  if (url.pathname === "/" && read)
    return rewrite(new URL("/coming-soon.html", url.origin), {
      headers: pageHeaders,
    });
  // Do not redirect API calls or write requests into HTML responses. Preview never replaces API authentication.
  if (url.pathname === "/api" || url.pathname.startsWith("/api/") || !read)
    return new Response(
      request.method === "HEAD"
        ? null
        : JSON.stringify({
            error:
              "The website is not open yet. Please contact admin@pambuilderscorp.com.",
          }),
      {
        status: 503,
        headers: {
          ...PRIVATE_HEADERS,
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
  return redirect(landing);
}
