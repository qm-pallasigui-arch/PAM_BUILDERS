import { Resend } from "resend";
import { z } from "zod";
import { del, get } from "@vercel/blob";
import {
  CONTACT_EMAIL,
  MAX_INQUIRY_ATTACHMENT_BYTES,
} from "../src/shared/inquiry.js";
import {
  createContactHandler,
  type ContactDependencies,
} from "../server/contact/handler.js";
import { consumeContactAttachmentUploadSession } from "../server/contact/attachments.js";
import { consumeContactLimit } from "../server/contact/rateLimit.js";
import { database } from "../server/portal/db.js";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "16kb",
    },
  },
};

export function contactConfig() {
  const from = process.env.FROM_EMAIL ?? "";
  const to = (process.env.RECEIVING_EMAIL ?? "").trim() || CONTACT_EMAIL;
  const origin = process.env.CONTACT_SITE_ORIGIN ?? "";
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.DATABASE_URL ||
    (process.env.CONTACT_RATE_LIMIT_SECRET?.length ?? 0) < 32 ||
    !z.email().safeParse(from).success ||
    !z.email().safeParse(to).success ||
    /[\r\n]/.test(from) ||
    /[\r\n]/.test(to) ||
    !/@(?:[a-z0-9-]+\.)*pambuilderscorp\.com$/i.test(from)
  )
    throw new Error("Contact email configuration is incomplete");
  const url = new URL(origin);
  if (
    url.origin !== origin ||
    !["http:", "https:"].includes(url.protocol) ||
    (process.env.VERCEL && url.protocol !== "https:")
  )
    throw new Error("Invalid contact origin");
  return {
    from: `PAM Builders Construction Corporation <${from}>`,
    to,
    origin,
    vercel: process.env.VERCEL === "1",
  };
}
export const sendInquiryEmail: ContactDependencies["send"] = async (email) => {
  const result = await new Resend(process.env.RESEND_API_KEY).emails.send(
    email,
  );
  return !result.error && Boolean(result.data?.id);
};

export default createContactHandler({
  config: contactConfig,
  attachmentStoreId: () => process.env.BLOB_STORE_ID ?? "",
  limit: (ip) =>
    consumeContactLimit(database(), ip, process.env.CONTACT_RATE_LIMIT_SECRET!),
  consumeAttachmentSession: (sessionId, ip) =>
    consumeContactAttachmentUploadSession(
      database(),
      sessionId,
      ip,
      process.env.CONTACT_RATE_LIMIT_SECRET!,
    ),
  getAttachment: async (url) => {
    const result = await get(url, { access: "private" });
    if (!result || result.statusCode !== 200)
      throw new Error("Contact attachment is unavailable.");
    if (result.blob.size > MAX_INQUIRY_ATTACHMENT_BYTES)
      throw new Error("Contact attachment exceeds the permitted size.");
    return {
      bytes: Buffer.from(await new Response(result.stream).arrayBuffer()),
      contentType: result.blob.contentType,
    };
  },
  deleteAttachments: (urls) => del(urls),
  send: sendInquiryEmail,
});
