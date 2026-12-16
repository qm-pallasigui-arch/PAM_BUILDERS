import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isIP } from "node:net";
import {
  BUDGET_RANGE_OPTIONS,
  CONTACT_EMAIL,
  inquiryAttachmentsSchema,
  inquiryAttachmentSessionSchema,
  MAX_INQUIRY_ATTACHMENT_BYTES,
  MAX_INQUIRY_ATTACHMENTS,
  MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES,
  PRIVACY_VERSION,
  inquirySchema,
} from "../../src/shared/inquiry.js";
import {
  isContactAttachmentUrl,
  isValidContactAttachment,
} from "./attachments.js";

export interface ContactDependencies {
  config: () => {
    from: string;
    to: string;
    origin: string;
    vercel: boolean;
  };
  attachmentStoreId: () => string;
  limit: (ip: string) => Promise<{ allowed: boolean; retryAfter: number }>;
  consumeAttachmentSession: (
    sessionId: string,
    ip: string,
  ) => Promise<{ file_count: number; total_bytes: number } | undefined>;
  getAttachment: (
    url: string,
  ) => Promise<{ bytes: Buffer; contentType: string }>;
  deleteAttachments: (urls: string[]) => Promise<void>;
  send: (email: {
    from: string;
    to: string;
    replyTo: string;
    subject: string;
    html: string;
    text: string;
    attachments?: { filename: string; content: Buffer }[];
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
    const mailAttachments: { filename: string; content: Buffer }[] = [];
    const cleanupUrls: string[] = [];
    try {
      if (req.body.attachments !== undefined) {
        const parsedAttachments = inquiryAttachmentsSchema.safeParse(
          req.body.attachments,
        );
        const parsedSession = inquiryAttachmentSessionSchema.safeParse(
          req.body.attachmentSessionId,
        );
        if (
          !parsedAttachments.success ||
          !parsedSession.success ||
          new Set(parsedAttachments.data?.map((file) => file.url)).size !==
            parsedAttachments.data?.length
        )
          return res.status(400).json({
            error: "Please choose valid photos or PDFs.",
            fields: {
              attachments: `Choose up to ${MAX_INQUIRY_ATTACHMENTS} supported files, 5 MB each and 10 MB total.`,
            },
          });

        const attachmentStoreId = deps.attachmentStoreId();
        if (
          !attachmentStoreId ||
          !parsedAttachments.data.every((file) =>
            isContactAttachmentUrl(
              file.url,
              attachmentStoreId,
              parsedSession.data,
            ),
          )
        )
          return res.status(400).json({
            error: "Please choose valid photos or PDFs.",
            fields: { attachments: "Please reselect your files and try again." },
          });

        const uploadSession = await deps.consumeAttachmentSession(
          parsedSession.data,
          ip,
        );
        if (
          !uploadSession ||
          uploadSession.file_count < parsedAttachments.data.length
        )
          return res.status(400).json({
            error: "Please reselect your files and try again.",
            fields: { attachments: "These files have expired. Please choose them again." },
          });

        cleanupUrls.push(...parsedAttachments.data.map((file) => file.url));
        if (
          uploadSession.total_bytes > MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES ||
          uploadSession.file_count > MAX_INQUIRY_ATTACHMENTS
        )
          return res.status(400).json({
            error: "Please choose valid photos or PDFs.",
            fields: {
              attachments: "The selected files exceed the attachment limits.",
            },
          });

        let totalBytes = 0;
        for (const file of parsedAttachments.data) {
          const stored = await deps.getAttachment(file.url);
          totalBytes += stored.bytes.length;
          if (
            !isValidContactAttachment(stored.bytes, stored.contentType) ||
            stored.bytes.length > MAX_INQUIRY_ATTACHMENT_BYTES ||
            totalBytes > MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES ||
            totalBytes > uploadSession.total_bytes
          )
            return res.status(400).json({
              error: "Please choose valid photos or PDFs.",
              fields: {
                attachments: "A file is invalid or the selected files exceed 10 MB total.",
              },
            });
          mailAttachments.push({
            filename: file.name,
            content: stored.bytes,
          });
        }
      }

      const fields = [
        ["Name", data.name],
        ["Mobile number", data.phone],
        ["Email", data.email],
        ["Project type", data.projectType],
        ["Project location", data.projectLocation],
        [
          "Budget range",
          BUDGET_RANGE_OPTIONS.find(
            (option) => option.value === data.budgetRange,
          )?.label ?? "Not provided",
        ],
        ["Timeline", data.timeline || "Not provided"],
        ["Message", data.message],
        [
          "Attachments",
          mailAttachments.length
            ? mailAttachments.map((file) => file.filename).join(", ")
            : "None",
        ],
        [
          "Privacy consent",
          `Given on ${new Date().toISOString()}; notice ${PRIVACY_VERSION}`,
        ],
      ];
      let sent: boolean;
      try {
        sent = await deps.send({
          from: config.from,
          to: config.to,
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
          ...(mailAttachments.length ? { attachments: mailAttachments } : {}),
        });
      } catch (failure) {
        console.error("Could not send contact inquiry email.", failure);
        return res.status(502).json({
          error: "We could not confirm sending. Please try again or email us.",
        });
      }
      if (!sent)
        return res.status(502).json({
          error: "We could not confirm sending. Please try again or email us.",
        });
      return res.status(200).json({ success: true });
    } catch (failure) {
      console.error("Could not retrieve contact inquiry attachments.", failure);
      return res
        .status(503)
        .json({
          error: "We could not access your files. Please choose them again or submit without attachments.",
        });
    } finally {
      if (cleanupUrls.length) {
        try {
          await deps.deleteAttachments(cleanupUrls);
        } catch (failure) {
          console.error("Could not delete processed contact attachments.", failure);
        }
      }
    }
  };
}
