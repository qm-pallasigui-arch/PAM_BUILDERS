import type { VercelRequest, VercelResponse } from "@vercel/node";
import { del, list } from "@vercel/blob";
import { database } from "../server/portal/db.js";

const RETENTION_MS = 24 * 60 * 60 * 1000;

export default async function cleanupContactAttachments(
  req: VercelRequest,
  res: VercelResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed." });
  }
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`)
    return res.status(401).json({ error: "Unauthorized." });
  if (!process.env.BLOB_READ_WRITE_TOKEN)
    return res
      .status(503)
      .json({ error: "Private file storage is unavailable." });

  const cutoff = Date.now() - RETENTION_MS;
  let cursor: string | undefined;
  let deleted = 0;
  try {
    do {
      const page = await list({
        prefix: "contact-inquiries/",
        limit: 1000,
        ...(cursor ? { cursor } : {}),
      });
      const expired = page.blobs.filter(
        (blob) =>
          blob.pathname.startsWith("contact-inquiries/") &&
          blob.uploadedAt.getTime() < cutoff,
      );
      if (expired.length) {
        await del(expired.map((blob) => blob.url));
        deleted += expired.length;
      }
      cursor = page.cursor;
      if (!page.hasMore) break;
    } while (cursor);
    if (process.env.DATABASE_URL) {
      await database().query(
        "DELETE FROM contact_attachment_upload_sessions WHERE expires_at <= now()",
      );
    }
    return res.status(200).json({ deleted });
  } catch (failure) {
    console.error("Could not clean up expired contact attachments.", failure);
    return res.status(500).json({ error: "Attachment cleanup failed." });
  }
}
