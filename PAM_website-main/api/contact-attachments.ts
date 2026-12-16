import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handleUpload } from "@vercel/blob/client";
import { isIP } from "node:net";
import {
  ContactAttachmentLimitError,
  InvalidContactAttachmentUploadError,
  contactAttachmentTokenOptions,
  reserveContactAttachmentUpload,
} from "../server/contact/attachments.js";
import { consumeContactLimit } from "../server/contact/rateLimit.js";
import { database } from "../server/portal/db.js";

function header(req: VercelRequest, name: string) {
  const value = req.headers[name];
  return typeof value === "string" ? value : "";
}

export default async function contactAttachments(
  req: VercelRequest,
  res: VercelResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const origin = process.env.CONTACT_SITE_ORIGIN ?? "";
  if (
    !origin ||
    header(req, "origin") !== origin ||
    header(req, "sec-fetch-site") === "cross-site"
  )
    return res.status(403).json({ error: "This request origin is not allowed." });
  if (
    !process.env.BLOB_READ_WRITE_TOKEN ||
    !process.env.BLOB_STORE_ID ||
    !process.env.DATABASE_URL ||
    (process.env.CONTACT_RATE_LIMIT_SECRET?.length ?? 0) < 32
  )
    return res
      .status(503)
      .json({ error: "File uploads are temporarily unavailable." });

  const ip =
    process.env.VERCEL === "1"
      ? header(req, "x-vercel-forwarded-for").split(",")[0].trim()
      : (req.socket?.remoteAddress ?? "");
  if (!isIP(ip))
    return res.status(503).json({ error: "Unable to process this upload." });

  try {
    const db = database();
    const limit = await consumeContactLimit(
      db,
      ip,
      process.env.CONTACT_RATE_LIMIT_SECRET!,
      "attachment-upload",
      10,
    );
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfter));
      return res
        .status(429)
        .json({ error: "Too many file uploads. Please wait ten minutes." });
    }

    const result = await handleUpload({
      request: req,
      body: req.body,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { sessionId, size, options } = contactAttachmentTokenOptions(
          pathname,
          clientPayload,
        );
        const reserved = await reserveContactAttachmentUpload(
          db,
          sessionId,
          ip,
          process.env.CONTACT_RATE_LIMIT_SECRET!,
          size,
        );
        if (!reserved) throw new ContactAttachmentLimitError();
        return options;
      },
    });
    return res.status(200).json(result);
  } catch (failure) {
    if (failure instanceof InvalidContactAttachmentUploadError)
      return res.status(400).json({ error: "Invalid file upload request." });
    if (failure instanceof ContactAttachmentLimitError)
      return res
        .status(429)
        .json({ error: "The attachment count or combined size limit was reached." });
    console.error("Could not authorize a contact attachment upload.", failure);
    return res
      .status(503)
      .json({ error: "File upload could not be authorized. Please try again." });
  }
}
