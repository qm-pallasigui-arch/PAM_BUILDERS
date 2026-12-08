import { Resend } from "resend";
import { z } from "zod";
import {
  createContactHandler,
  type ContactDependencies,
} from "../server/contact/handler.js";
import { consumeContactLimit } from "../server/contact/rateLimit.js";
import { database } from "../server/portal/db.js";

export function contactConfig() {
  const from = process.env.FROM_EMAIL ?? "";
  const origin = process.env.CONTACT_SITE_ORIGIN ?? "";
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.DATABASE_URL ||
    (process.env.CONTACT_RATE_LIMIT_SECRET?.length ?? 0) < 32 ||
    !z.email().safeParse(from).success ||
    /[\r\n]/.test(from) ||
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
  limit: (ip) =>
    consumeContactLimit(database(), ip, process.env.CONTACT_RATE_LIMIT_SECRET!),
  send: sendInquiryEmail,
});
