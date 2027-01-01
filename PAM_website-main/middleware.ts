import { comingSoonGate } from "./server/comingSoon/gate.js";

// Vercel's framework-independent middleware; no NEXT_ or VITE_ secrets.
export const config = { runtime: "nodejs", matcher: "/:path*" };

export default function middleware(request: Request) {
  return comingSoonGate(request, {
    // Fail closed when unset, but honor an explicit false in every environment.
    enabled: process.env.COMING_SOON_ENABLED !== "false",
    secret: process.env.PREVIEW_ACCESS_SECRET,
    indexPublicLanding: process.env.VERCEL_ENV === "production",
  });
}
