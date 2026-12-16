import { z } from "zod";

export const CONTACT_EMAIL = "admin@pambuilderscorp.com";
export const BOOKING_URL = "https://calendar.app.google/CJ6mY75UfPDTLRg89";
export const PRIVACY_VERSION = "2026-12-14";
export const PROJECT_TYPES = [
  "New house",
  "Commercial",
  "Design and Build",
  "Building Plans",
  "General Construction",
  "Interior Fit-outs",
  "Renovation",
  "Masonry Works",
  "Tiling Works",
  "Painting and Waterproofing",
  "Other",
] as const;
export const BUDGET_RANGE_OPTIONS = [
  { value: "under-250000", label: "Under ₱250,000" },
  { value: "250000-749999", label: "₱250,000–₱749,999" },
  { value: "750000-1999999", label: "₱750,000–₱1,999,999" },
  { value: "2000000-4999999", label: "₱2,000,000–₱4,999,999" },
  { value: "5000000-plus", label: "₱5,000,000 or more" },
  { value: "unsure", label: "Not sure yet" },
  { value: "prefer-not-to-say", label: "Prefer not to say" },
] as const;
export const INQUIRY_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;
export const MAX_INQUIRY_ATTACHMENTS = 5;
export const MAX_INQUIRY_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const singleLine = (max: number) =>
  z
    .string()
    .max(max)
    .regex(
      /^[^\x00-\x1f\x7f]*$/,
      "Use a single line without control characters.",
    )
    .trim()
    .min(1, "This field is required.");
export const inquirySchema = z.object({
  name: singleLine(120),
  phone: singleLine(30)
    .regex(/^[+\d ()-]+$/, "Enter a valid mobile number.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15;
    }, "Enter a mobile number with 7–15 digits."),
  email: singleLine(254).pipe(z.email("Enter a valid email address.")),
  projectType: z.enum(PROJECT_TYPES, { error: "Choose a project type." }),
  projectLocation: singleLine(200),
  budgetRange: z
    .union([
      z.literal(""),
      z.enum(BUDGET_RANGE_OPTIONS.map((option) => option.value)),
    ])
    .optional()
    .default(""),
  timeline: z.string().trim().max(200).optional().default(""),
  message: z
    .string()
    .max(4000)
    .regex(/^[^\x00-\x08\x0b\x0c\x0e-\x1f\x7f]*$/, "Remove control characters.")
    .trim()
    .min(1, "Tell us about your project."),
  consent: z.literal(true, {
    error: "Please read the privacy notice and give your consent.",
  }),
  honeypot: z.string().max(200).optional().default(""),
});
export const inquiryAttachmentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine(
      (name) =>
        name !== "." &&
        name !== ".." &&
        !/[\/\\\x00-\x1f\x7f]/.test(name),
      "Use a file name without path separators or control characters.",
    ),
  url: z.string().url().max(600),
});
export const inquiryAttachmentsSchema = z
  .array(inquiryAttachmentSchema)
  .min(1)
  .max(MAX_INQUIRY_ATTACHMENTS);
export const inquiryAttachmentSessionSchema = z.string().uuid();
export type Inquiry = z.infer<typeof inquirySchema>;
