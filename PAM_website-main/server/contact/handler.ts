import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isIP } from "node:net";
import {
  CONTACT_EMAIL,
  PRIVACY_VERSION,
  inquirySchema,
} from "../../src/shared/inquiry.js";

export interface ContactDependencies {
  config: () => { from: string; origin: string; vercel: boolean };
  limit: (ip: string) => Promise<{ allowed: boolean; retryAfter: number }>;
  send: (email: {
    from: string;
    to: string;
    replyTo: string;
    subject: string;
    html: string;
    text: string;
  }) => Promise<boolean>;
}
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );
const header = (req: VercelRequest, name: string) =>
  typeof req.headers[name] === "string" ? (req.headers[name] as string) : "";

export function createContactHandler(deps: ContactDependencies) {
  return async (req: VercelRequest, res: VercelResponse) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "Method not allowed." });
    }
    if (
      header(req, "content-type").split(";")[0].trim().toLowerCase() !==
      "application/json"
    )
      return res.status(415).json({ error: "Send JSON only." });
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body))
      return res.status(400).json({ error: "Invalid request body." });
    if (Buffer.byteLength(JSON.stringify(req.body), "utf8") > 16000)
      return res.status(413).json({ error: "Inquiry is too large." });
    let config: ReturnType<ContactDependencies["config"]>;
    try {
      config = deps.config();
    } catch {
      return res
        .status(503)
        .json({
          error: `Inquiries are temporarily unavailable. Email ${CONTACT_EMAIL}.`,
        });
    }
    const origin = header(req, "origin");
    if (
      (origin && origin !== config.origin) ||
      header(req, "sec-fetch-site") === "cross-site"
    )
      return res
        .status(403)
        .json({ error: "This request origin is not allowed." });
    const ip = config.vercel
      ? header(req, "x-vercel-forwarded-for").split(",")[0].trim()
      : (req.socket?.remoteAddress ?? "");
    if (!isIP(ip))
      return res
        .status(503)
        .json({ error: "Unable to process this request. Please email us." });
    try {
      const limit = await deps.limit(ip);
      if (!limit.allowed) {
        res.setHeader("Retry-After", String(limit.retryAfter));
        return res
          .status(429)
          .json({
            error: "Too many attempts. Please wait ten minutes or email us.",
          });
      }
    } catch {
      return res
        .status(503)
        .json({
          error: "Inquiries are temporarily unavailable. Please email us.",
        });
    }
    if (typeof req.body.honeypot === "string" && req.body.honeypot.trim())
      return res.status(200).json({ success: true });
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success)
      return res
        .status(400)
        .json({
          error: "Please check the required fields.",
          fields: Object.fromEntries(
            parsed.error.issues.map((issue) => [issue.path[0], issue.message]),
          ),
        });
    const data = parsed.data;
    const fields = [
      ["Name", data.name],
      ["Mobile number", data.phone],
      ["Email", data.email],
      ["Project type", data.projectType],
      ["Project location", data.projectLocation],
      ["Message", data.message],
      [
        "Privacy consent",
        `Given on ${new Date().toISOString()}; notice ${PRIVACY_VERSION}`,
      ],
    ];
    try {
      const sent = await deps.send({
        from: config.from,
        to: CONTACT_EMAIL,
        replyTo: data.email,
        subject: `PAM website inquiry: ${data.projectType}`,
        text: fields
          .map(([label, value]) => `${label}:\n${value}`)
          .join("\n\n"),
        html: fields
          .map(
            ([label, value]) =>
              `<p><strong>${label}</strong><br>${escapeHtml(value).replace(/\n/g, "<br>")}</p>`,
          )
          .join(""),
      });
      if (!sent)
        return res
          .status(502)
          .json({
            error:
              "We could not confirm sending. Please try again or email us.",
          });
      return res.status(200).json({ success: true });
    } catch {
      return res
        .status(502)
        .json({
          error: "We could not confirm sending. Please try again or email us.",
        });
    }
  };
}
