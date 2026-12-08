import { z } from "zod";

export const CONTACT_EMAIL = "admin@pambuilderscorp.com";
export const BOOKING_URL = "https://calendar.app.google/CJ6mY75UfPDTLRg89";
export const PRIVACY_VERSION = "2026-12-08-draft";
export const PROJECT_TYPES = [
  "New house",
  "Renovation",
  "Commercial",
  "Other",
] as const;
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
export type Inquiry = z.infer<typeof inquirySchema>;
