import { createHmac } from "node:crypto";
import type { Queryable } from "../portal/db.js";
import {
  INQUIRY_ATTACHMENT_TYPES,
  MAX_INQUIRY_ATTACHMENT_BYTES,
  MAX_INQUIRY_ATTACHMENTS,
  MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES,
} from "../../src/shared/inquiry.js";

export class InvalidContactAttachmentUploadError extends Error {}
export class ContactAttachmentLimitError extends Error {}
const uuidPattern =
  "[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}";

export async function reserveContactAttachmentUpload(
  db: Queryable,
  sessionId: string,
  ip: string,
  secret: string,
  fileSize: number,
) {
  const ipHash = createHmac("sha256", secret)
    .update(`contact-attachment-session:${ip}`)
    .digest("hex");
  await db.query(
    "DELETE FROM contact_attachment_upload_sessions WHERE expires_at <= now()",
  );
  const { rows } = await db.query(
    `
    INSERT INTO contact_attachment_upload_sessions
      (session_id, ip_hash, file_count, total_bytes, expires_at)
    VALUES ($1, $2, 1, $3, now() + interval '1 hour')
    ON CONFLICT (session_id) DO UPDATE SET
      ip_hash = EXCLUDED.ip_hash,
      file_count = CASE
        WHEN contact_attachment_upload_sessions.expires_at <= now() THEN 1
        ELSE contact_attachment_upload_sessions.file_count + 1
      END,
      total_bytes = CASE
        WHEN contact_attachment_upload_sessions.expires_at <= now() THEN EXCLUDED.total_bytes
        ELSE contact_attachment_upload_sessions.total_bytes + EXCLUDED.total_bytes
      END,
      expires_at = now() + interval '1 hour'
    WHERE contact_attachment_upload_sessions.expires_at <= now()
       OR (
         contact_attachment_upload_sessions.ip_hash = EXCLUDED.ip_hash
         AND contact_attachment_upload_sessions.file_count < $4
         AND contact_attachment_upload_sessions.total_bytes + EXCLUDED.total_bytes <= $5
       )
    RETURNING file_count, total_bytes
  `,
    [
      sessionId,
      ipHash,
      fileSize,
      MAX_INQUIRY_ATTACHMENTS,
      MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES,
    ],
  );
  return rows.length > 0;
}

export async function consumeContactAttachmentUploadSession(
  db: Queryable,
  sessionId: string,
  ip: string,
  secret: string,
) {
  const ipHash = createHmac("sha256", secret)
    .update(`contact-attachment-session:${ip}`)
    .digest("hex");
  const { rows } = await db.query(
    `
    DELETE FROM contact_attachment_upload_sessions
    WHERE session_id = $1 AND ip_hash = $2 AND expires_at > now()
    RETURNING file_count, total_bytes
  `,
    [sessionId, ipHash],
  );
  return rows[0] as { file_count: number; total_bytes: number } | undefined;
}

export function isContactAttachmentUrl(
  value: string,
  storeId: string,
  sessionId: string,
) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === `${storeId}.private.blob.vercel-storage.com` &&
      !url.port &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      new RegExp(
        `^/contact-inquiries/${sessionId}/${uuidPattern}\\.(?:jpg|png|webp|pdf)$`,
        "i",
      ).test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function contactAttachmentTokenOptions(
  pathname: string,
  clientPayload: string | null,
) {
  let decoded: unknown;
  try {
    decoded = JSON.parse(clientPayload ?? "");
  } catch {
    throw new InvalidContactAttachmentUploadError("Invalid upload request.");
  }
  if (
    typeof decoded !== "object" ||
    decoded === null ||
    Array.isArray(decoded)
  )
    throw new InvalidContactAttachmentUploadError("Invalid upload request.");
  const payload = decoded as Record<string, unknown>;
  const sessionId =
    typeof payload.sessionId === "string" &&
    new RegExp(`^${uuidPattern}$`, "i").test(payload.sessionId)
      ? payload.sessionId
      : "";
  const size =
    typeof payload.size === "number" &&
    Number.isInteger(payload.size) &&
    payload.size > 0 &&
    payload.size <= MAX_INQUIRY_ATTACHMENT_BYTES
      ? payload.size
      : 0;
  const validPath = new RegExp(
    `^contact-inquiries/${sessionId}/${uuidPattern}\\.(?:jpg|png|webp|pdf)$`,
    "i",
  ).test(pathname);
  if (!sessionId || !size || !validPath)
    throw new InvalidContactAttachmentUploadError("Invalid upload request.");
  return {
    sessionId,
    size,
    options: {
      allowedContentTypes: [...INQUIRY_ATTACHMENT_TYPES],
      maximumSizeInBytes: size,
      validUntil: Date.now() + 10 * 60 * 1000,
      addRandomSuffix: false,
    },
  };
}

export function isValidContactAttachment(bytes: Buffer, contentType: string) {
  if (
    !bytes.length ||
    bytes.length > MAX_INQUIRY_ATTACHMENT_BYTES ||
    !INQUIRY_ATTACHMENT_TYPES.some((type) => type === contentType)
  )
    return false;
  if (contentType === "application/pdf")
    return bytes.subarray(0, 5).toString() === "%PDF-";
  if (contentType === "image/jpeg")
    return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  if (contentType === "image/png")
    return bytes
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return (
    bytes.subarray(0, 4).toString() === "RIFF" &&
    bytes.subarray(8, 12).toString() === "WEBP"
  );
}
