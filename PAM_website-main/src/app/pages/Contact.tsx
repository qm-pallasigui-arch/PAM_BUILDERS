import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { upload } from "@vercel/blob/client";
import { useWebsiteContent } from "../portal/content";
import { phoneHref } from "../components/ContentCards";
import { BookingButton } from "../components/BookingButton";
import {
  emptyInquiry,
  readInquiryDraft,
  saveInquiryDraft,
} from "../website/inquiryDraft";
import {
  BUDGET_RANGE_OPTIONS,
  CONTACT_EMAIL,
  INQUIRY_ATTACHMENT_TYPES,
  MAX_INQUIRY_ATTACHMENT_BYTES,
  MAX_INQUIRY_ATTACHMENTS,
  MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES,
  PROJECT_TYPES,
  inquirySchema,
} from "../../shared/inquiry";
import { whatsappHref } from "../website/contactLinks";

const emptyForm = emptyInquiry;
const ATTACHMENT_EXTENSIONS: Record<(typeof INQUIRY_ATTACHMENT_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const TIMELINE_OPTIONS = [
  { value: "Within 1 month", label: "Within 1 month" },
  { value: "1–3 months", label: "1–3 months" },
  { value: "3–6 months", label: "3–6 months" },
  { value: "6–12 months", label: "6–12 months" },
  { value: "More than 12 months", label: "More than 12 months" },
  { value: "Flexible", label: "Flexible" },
  { value: "Not sure yet", label: "Not sure yet" },
] as const;

function timelineChoice(value: string) {
  if (value === "Specific date" || value.startsWith("Specific date: "))
    return "specific-date";
  if (value === "Other" || value.startsWith("Other:")) return "other";
  if (TIMELINE_OPTIONS.some((option) => option.value === value)) return value;
  return value ? "other" : "";
}

function timelineDate(value: string) {
  return /^Specific date: (\d{4}-\d{2}-\d{2})$/.exec(value)?.[1] ?? "";
}

function otherTimelineDetails(value: string) {
  if (value.startsWith("Other:")) return value.slice("Other:".length).trimStart();
  return value === "Other" ? "" : value;
}

export function Contact() {
  const { content } = useWebsiteContent();
  const contact = content.contact;
  const [params] = useSearchParams();
  const [draftSaved, setDraftSaved] = useState(false);
  const [draftNotice, setDraftNotice] = useState("");
  const [form, setForm] = useState(() => {
    let draft: typeof emptyForm | null = null;
    try {
      draft = readInquiryDraft(window.sessionStorage);
    } catch {
      /* Storage may be disabled; the form remains usable. */
    }
    const service = (params.get("service") ?? "").slice(0, 120);
    const project = (params.get("project") ?? "").slice(0, 200);
    const context = [
      service ? `Service of interest: ${service}` : "",
      project ? `Project reference: ${project}` : "",
    ].filter((line) => line && !draft?.message.includes(line));
    const message = [draft?.message ?? "", ...context]
      .filter(Boolean)
      .join("\n");
    return {
      ...emptyForm,
      ...draft,
      projectType:
        draft?.projectType ||
        (PROJECT_TYPES.some((type) => type === service) ? service : ""),
      message: message.length <= 4000 ? message : (draft?.message ?? ""),
    };
  });
  const [honeypot, setHoneypot] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const optionalDetails = useRef<HTMLDetailsElement>(null);
  const lock = useRef(false);
  useEffect(() => {
    try {
      setDraftSaved(saveInquiryDraft(window.sessionStorage, form));
    } catch {
      setDraftSaved(false);
    }
  }, [form]);
  useEffect(() => {
    if (error || success) feedback.current?.focus();
  }, [error, success]);
  useEffect(() => {
    if (errors.budgetRange || errors.timeline || errors.attachments)
      optionalDetails.current?.setAttribute("open", "");
  }, [errors]);
  const change = (key: keyof typeof form, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setSuccess(false);
    setDraftNotice("");
  };
  const selectedTimeline = timelineChoice(form.timeline);
  const fieldError = (key: string) =>
    errors[key] ? (
      <p id={`${key}-error`} className="mt-2 text-sm text-red-800">
        {errors[key]}
      </p>
    ) : null;
  const describedBy = (key: string) =>
    errors[key] ? `${key}-error` : undefined;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (lock.current) return;
    setError("");
    setSuccess(false);
    const parsed = inquirySchema.safeParse({ ...form, honeypot });
    if (!parsed.success) {
      const fields = Object.fromEntries(
        parsed.error.issues.map((issue) => [
          String(issue.path[0]),
          issue.message,
        ]),
      );
      setErrors(fields);
      if (fields.budgetRange || fields.timeline || fields.attachments)
        optionalDetails.current?.setAttribute("open", "");
      const first = event.currentTarget.elements.namedItem(
        String(parsed.error.issues[0].path[0]),
      );
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setErrors({});
    lock.current = true;
    setSubmitting(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 120000);
    try {
      const attachmentSessionId = crypto.randomUUID();
      const uploadedAttachments: { name: string; url: string }[] = [];
      for (const [index, file] of attachments.entries()) {
        setUploadStatus(
          `Uploading file ${index + 1} of ${attachments.length}…`,
        );
        const extension = INQUIRY_ATTACHMENT_TYPES.flatMap((type) =>
          type === file.type ? [ATTACHMENT_EXTENSIONS[type]] : [],
        )[0];
        if (!extension) throw new Error("File upload failed.");
        let blob: Awaited<ReturnType<typeof upload>>;
        try {
          blob = await upload(
            `contact-inquiries/${attachmentSessionId}/${crypto.randomUUID()}.${extension}`,
            file,
            {
              access: "private",
              handleUploadUrl: "/api/contact-attachments",
              contentType: file.type,
              clientPayload: JSON.stringify({
                sessionId: attachmentSessionId,
                size: file.size,
              }),
              abortSignal: controller.signal,
            },
          );
        } catch {
          throw new Error("File upload failed.");
        }
        uploadedAttachments.push({ name: file.name, url: blob.url });
      }

      setUploadStatus("Sending your inquiry…");
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          ...(uploadedAttachments.length
            ? {
                attachmentSessionId,
                attachments: uploadedAttachments,
              }
            : {}),
        }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true) {
        if (response.status === 400 && result?.fields) setErrors(result.fields);
        throw new Error(
          response.status === 429
            ? "Too many attempts. Please wait ten minutes or email us. Your details have been kept."
            : "We could not confirm sending. Your details have been kept. Please try again or email us.",
        );
      }
      setSuccess(true);
      setForm({ ...emptyForm });
      setHoneypot("");
      setAttachments([]);
      setUploadStatus("");
      if (attachmentInput.current) attachmentInput.current.value = "";
    } catch (failure) {
      setError(
        failure instanceof Error && failure.message === "File upload failed."
          ? "We could not upload your files. Your details have been kept. Please try again or email us."
          : failure instanceof Error &&
              failure.name !== "AbortError" &&
              failure.message.startsWith("Too many")
            ? failure.message
            : "We could not confirm sending. Your details have been kept. Please try again or email us.",
      );
    } finally {
      window.clearTimeout(timeout);
      lock.current = false;
      setSubmitting(false);
      setUploadStatus("");
    }
  };
  return (
    <div className="contact-page">
      <section className="contact-intro">
        <div className="site-container">
          <p className="site-eyebrow">Contact PAM</p>
          <h1>Let’s discuss your project.</h1>
          <p className="contact-intro-copy">
            Choose a time to talk, or send us your project details.
          </p>
          <nav className="contact-quick-links" aria-label="Quick contact">
            {contact.cards
              .filter((card) => card.kind === "phone")
              .flatMap((card) => card.lines)
              .slice(0, 1)
              .map((phone) => (
                <a key={phone} className="site-link" href={phoneHref(phone)}>
                  Call PAM<span className="sr-only"> at {phone}</span>
                </a>
              ))}
            {whatsappHref && (
              <a
                className="site-link"
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
              >
                Message us on WhatsApp
              </a>
            )}
            <a className="site-link" href={`mailto:${CONTACT_EMAIL}`}>
              Email PAM<span className="sr-only"> at {CONTACT_EMAIL}</span>
            </a>
          </nav>
        </div>
      </section>
      <section className="contact-content">
        <div className="site-container">
          <section
            className="contact-booking"
            aria-labelledby="booking-heading"
          >
            <div>
              <h2 id="booking-heading">Start with a conversation.</h2>
              <p>Phone call or in-person meeting</p>
            </div>
            <BookingButton />
          </section>
          <div className="contact-grid">
            <div className="contact-inquiry">
              <h2 className="mb-2" id="inquiry-heading">
                Send an Inquiry
              </h2>
              <p className="text-stone-600 mb-6">
                Prefer to write? Fields marked <span className="required-mark" aria-hidden="true">*</span> are required. Optional details can be left blank.
              </p>
              {(error || success) && (
                <div
                  ref={feedback}
                  tabIndex={-1}
                  role={error ? "alert" : "status"}
                  className={`mb-6 border-l-4 p-5 ${error ? "border-red-700 bg-red-50 text-red-900" : "border-green-700 bg-green-50 text-green-900"}`}
                >
                  {error ||
                    "Your inquiry has been sent. The team will review your details and contact you to discuss the scope."}
                  {error && (
                    <p className="mt-2">
                      Email:{" "}
                      <a
                        className="underline break-words"
                        href={`mailto:${CONTACT_EMAIL}`}
                      >
                        {CONTACT_EMAIL}
                      </a>
                    </p>
                  )}
                </div>
              )}
              <form
                className="site-form"
                onSubmit={submit}
                aria-labelledby="inquiry-heading"
                aria-busy={submitting}
              >
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label htmlFor="website">Leave this blank</label>
                  <input
                    id="website"
                    name="honeypot"
                    value={honeypot}
                    onChange={(event) => setHoneypot(event.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    maxLength={200}
                  />
                </div>
                <fieldset disabled={submitting} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    {(
                      [
                        ["name", "Full name", "text", "name", 120],
                        ["phone", "Mobile number", "tel", "tel", 30],
                        ["email", "Email address", "email", "email", 254],
                      ] as const
                    ).map(([key, label, type, autocomplete, max]) => (
                      <div key={key}>
                        <label htmlFor={key}>
                          {label}
                          <span className="required-mark" aria-hidden="true"> *</span>
                        </label>
                        <input
                          id={key}
                          name={key}
                          type={type}
                          autoComplete={autocomplete}
                          required
                          maxLength={max}
                          placeholder={
                            key === "name"
                              ? "e.g., Juan Dela Cruz"
                              : key === "phone"
                                ? "e.g., 0917 123 4567"
                                : "you@example.com"
                          }
                          value={form[key]}
                          onChange={(event) => change(key, event.target.value)}
                          aria-invalid={!!errors[key]}
                          aria-describedby={describedBy(key)}
                        />
                        {fieldError(key)}
                      </div>
                    ))}
                    <div>
                      <label htmlFor="projectType">
                        Project type
                        <span className="required-mark" aria-hidden="true"> *</span>
                      </label>
                      <select
                        id="projectType"
                        name="projectType"
                        required
                        value={form.projectType}
                        onChange={(event) =>
                          change("projectType", event.target.value)
                        }
                        aria-invalid={!!errors.projectType}
                        aria-describedby={describedBy("projectType")}
                      >
                        <option value="">Choose a project type</option>
                        {PROJECT_TYPES.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                      {fieldError("projectType")}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="projectLocation">
                      Project location
                      <span className="required-mark" aria-hidden="true"> *</span>
                    </label>
                    <input
                      id="projectLocation"
                      name="projectLocation"
                      autoComplete="off"
                      required
                      maxLength={200}
                      placeholder="City or municipality, province"
                      value={form.projectLocation}
                      onChange={(event) =>
                        change("projectLocation", event.target.value)
                      }
                      aria-invalid={!!errors.projectLocation}
                      aria-describedby={
                        describedBy("projectLocation") ?? "location-help"
                      }
                    />
                    <p
                      id="location-help"
                      className="mt-2 text-sm text-stone-600"
                    >
                      City or municipality and province are enough for an
                      initial inquiry.
                    </p>
                    {fieldError("projectLocation")}
                  </div>
                  <div>
                    <label htmlFor="message">
                      Message
                      <span className="required-mark" aria-hidden="true"> *</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      maxLength={4000}
                      rows={4}
                      placeholder="What would you like built or changed? Include the size, current condition, and your priorities."
                      value={form.message}
                      onChange={(event) =>
                        change("message", event.target.value)
                      }
                      aria-invalid={!!errors.message}
                      aria-describedby={
                        describedBy("message") ?? "message-help"
                      }
                    />
                    <p
                      id="message-help"
                      className="mt-2 text-sm text-stone-600"
                    >
                      Describe the work and any other useful context.
                      Please avoid sensitive personal information.
                    </p>
                    {fieldError("message")}
                  </div>
                  <details ref={optionalDetails} className="contact-optional-details">
                    <summary>Optional project details</summary>
                    <div className="contact-optional-fields">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="budgetRange">
                        Budget range (optional)
                      </label>
                      <select
                        id="budgetRange"
                        name="budgetRange"
                        value={form.budgetRange}
                        onChange={(event) =>
                          change("budgetRange", event.target.value)
                        }
                        aria-invalid={!!errors.budgetRange}
                        aria-describedby={
                          describedBy("budgetRange") ?? "budget-range-help"
                        }
                      >
                        <option value="">Choose a range (optional)</option>
                        {BUDGET_RANGE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <p
                        id="budget-range-help"
                        className="mt-2 text-sm text-stone-600"
                      >
                        Choose the closest estimated total project budget. “Not
                        sure yet” is fine.
                      </p>
                      {fieldError("budgetRange")}
                    </div>
                    <div>
                      <label htmlFor="timeline">
                        Preferred start time (optional)
                      </label>
                      <select
                        id="timeline"
                        name="timeline"
                        value={selectedTimeline}
                        onChange={(event) => {
                          const value = event.target.value;
                          change(
                            "timeline",
                            value === "specific-date"
                              ? "Specific date"
                              : value === "other"
                                ? "Other"
                                : value,
                          );
                        }}
                        aria-invalid={!!errors.timeline}
                        aria-describedby={
                          describedBy("timeline") ?? "timeline-help"
                        }
                      >
                        <option value="">Choose a start window (optional)</option>
                        {TIMELINE_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                        <option value="specific-date">I have a specific date</option>
                        <option value="other">Other timing</option>
                      </select>
                      <p
                        id="timeline-help"
                        className="mt-2 text-sm text-stone-600"
                      >
                        Choose when you would ideally like work to start.
                      </p>
                      {selectedTimeline === "specific-date" && (
                        <div className="mt-3">
                          <label htmlFor="timelineDate">
                            Preferred start date
                            <span className="required-mark" aria-hidden="true"> *</span>
                          </label>
                          <input
                            id="timelineDate"
                            name="timelineDate"
                            type="date"
                            required
                            onInvalid={() => optionalDetails.current?.setAttribute("open", "")}
                            aria-label="Preferred start date (required)"
                            value={timelineDate(form.timeline)}
                            onChange={(event) =>
                              change(
                                "timeline",
                                event.target.value
                                  ? `Specific date: ${event.target.value}`
                                  : "Specific date",
                              )
                            }
                            aria-invalid={!!errors.timeline}
                            aria-describedby={describedBy("timeline")}
                          />
                        </div>
                      )}
                      {selectedTimeline === "other" && (
                        <div className="mt-3">
                          <label htmlFor="timelineOther">
                            Other timing details
                            <span className="required-mark" aria-hidden="true"> *</span>
                          </label>
                          <input
                            id="timelineOther"
                            name="timelineOther"
                            maxLength={180}
                            required
                            onInvalid={() => optionalDetails.current?.setAttribute("open", "")}
                            placeholder="e.g., After tenant handover in September"
                            value={otherTimelineDetails(form.timeline)}
                            onChange={(event) =>
                              change("timeline", `Other: ${event.target.value}`)
                            }
                            aria-invalid={!!errors.timeline}
                            aria-describedby={describedBy("timeline")}
                          />
                        </div>
                      )}
                      {fieldError("timeline")}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="attachments">
                      Plans or photos (optional)
                    </label>
                    <input
                      ref={attachmentInput}
                      id="attachments"
                      name="attachments"
                      type="file"
                      accept={INQUIRY_ATTACHMENT_TYPES.join(",")}
                      multiple
                      onChange={(event) => {
                        const selected = Array.from(event.target.files ?? []);
                        event.target.value = "";
                        const next = [...attachments, ...selected];
                        const issue =
                          next.length > MAX_INQUIRY_ATTACHMENTS
                            ? `Choose no more than ${MAX_INQUIRY_ATTACHMENTS} files.`
                            : next.some(
                                  (file) =>
                                    !INQUIRY_ATTACHMENT_TYPES.some(
                                      (type) => type === file.type,
                                    ) ||
                                    !file.size ||
                                    file.size > MAX_INQUIRY_ATTACHMENT_BYTES,
                                )
                              ? "Choose JPEG, PNG, WebP or PDF files up to 5 MB each."
                              : next.some(
                                    (file) =>
                                      file.name.length > 120 ||
                                      /[\/\\\x00-\x1f\x7f]/.test(file.name),
                                  )
                                ? "Use file names up to 120 characters without path separators."
                                : next.reduce(
                                      (total, file) => total + file.size,
                                      0,
                                    ) > MAX_INQUIRY_TOTAL_ATTACHMENT_BYTES
                                  ? "Choose files with a combined size up to 10 MB."
                                  : "";
                        if (issue) {
                          setErrors((current) => ({
                            ...current,
                            attachments: issue,
                          }));
                          return;
                        }
                        setAttachments(next);
                        setErrors((current) => ({
                          ...current,
                          attachments: "",
                        }));
                      }}
                      aria-invalid={!!errors.attachments}
                      aria-describedby={
                        describedBy("attachments") ?? "attachment-help"
                      }
                    />
                    <p
                      id="attachment-help"
                      className="mt-2 text-sm text-stone-600"
                    >
                      Choose up to 5 JPEG, PNG, WebP or PDF files, no more than
                      5 MB each and 10 MB combined. Files are emailed with your
                      inquiry; avoid sensitive or confidential documents.
                    </p>
                    {attachments.length > 0 && (
                      <ul className="contact-attachment-list" aria-label="Selected files">
                        {attachments.map((file, index) => (
                          <li key={`${file.name}-${index}`}>
                            <span>{file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)</span>
                            <button
                              type="button"
                              className="site-link"
                              disabled={submitting}
                              aria-label={`Remove ${file.name}`}
                              onClick={() => {
                                setAttachments((current) =>
                                  current.filter((_, fileIndex) => fileIndex !== index),
                                );
                                setErrors((current) => ({
                                  ...current,
                                  attachments: "",
                                }));
                              }}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {fieldError("attachments")}
                  </div>
                    </div>
                  </details>
                  <div>
                    <div className="flex items-start gap-3">
                      <input
                        id="consent"
                        name="consent"
                        type="checkbox"
                        required
                        checked={form.consent}
                        onChange={(event) =>
                          change("consent", event.target.checked)
                        }
                        aria-invalid={!!errors.consent}
                        aria-describedby={describedBy("consent")}
                      />
                      <label htmlFor="consent">
                        I have read the{" "}
                        <Link
                          className="underline"
                          to="/privacy"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          privacy notice
                          <span className="sr-only"> (opens in a new tab)</span>
                        </Link>{" "}
                        and consent to PAM Builders using my details to respond
                        to this inquiry.
                        <span className="required-mark" aria-hidden="true"> *</span>
                      </label>
                    </div>
                    {fieldError("consent")}
                  </div>
                  <button
                    type="submit"
                    className="site-button w-full sm:w-auto"
                    disabled={submitting}
                  >
                    {submitting ? "Sending inquiry…" : "Send an Inquiry"}
                  </button>
                </fieldset>
                <p
                  role="status"
                  aria-live="polite"
                  className="contact-send-status text-sm"
                >
                  {uploadStatus ||
                    (submitting ? "Sending your inquiry. Please wait." : "")}
                </p>
              </form>
              <p className="mt-4 text-sm text-stone-600">
                The team will review your details and contact you to discuss the
                scope.
              </p>
              <div className="inquiry-draft-controls">
                <p className="text-sm text-stone-600">
                  {draftSaved
                    ? "Your inquiry details are saved in this tab. Entries older than 24 hours are discarded when you return."
                    : "Your details stay on this page while it is open."}
                </p>
                <button
                  type="button"
                  className="site-link"
                  disabled={submitting}
                  onClick={() => {
                    setForm({ ...emptyForm });
                    setErrors({});
                    setError("");
                    setSuccess(false);
                    setHoneypot("");
                    setAttachments([]);
                    setUploadStatus("");
                    if (attachmentInput.current)
                      attachmentInput.current.value = "";
                    setDraftNotice("Saved inquiry cleared.");
                    document.getElementById("name")?.focus();
                  }}
                >
                  Clear saved inquiry
                </button>
              </div>
              <p className="text-sm" role="status">
                {draftNotice}
              </p>
            </div>
            <aside
              className="contact-details"
              aria-labelledby="contact-details-heading"
            >
              <h2 id="contact-details-heading">Contact details</h2>
              <div className="divide-y divide-stone-200">
                <section className="py-5">
                  <h3>Email</h3>
                  <a
                    className="block py-2 underline break-words"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </section>
                {contact.cards
                  .filter((card) => card.kind !== "email")
                  .map((card) => (
                    <section className="py-5 first:pt-0" key={card.id}>
                      <h3 className="mb-3">{card.title}</h3>
                      {card.lines.map((line, index) =>
                        card.kind === "phone" ? (
                          <a
                            className="block py-2 underline underline-offset-4"
                            key={index}
                            href={phoneHref(line)}
                          >
                            {line}
                          </a>
                        ) : card.kind === "email" ? (
                          <a
                            className="block py-2 underline underline-offset-4 break-words"
                            key={index}
                            href={`mailto:${line}`}
                          >
                            {line}
                          </a>
                        ) : (
                          <p className="text-stone-600" key={index}>
                            {line}
                          </p>
                        ),
                      )}
                      {card.note && (
                        <p className="text-sm text-stone-600 mt-2">
                          {card.note}
                        </p>
                      )}
                    </section>
                  ))}
              </div>
            </aside>
          </div>
        </div>
      </section>
      {contact.emergency.enabled && (
        <section className="site-section site-cta">
          <div className="site-container">
            <h2>{contact.emergency.title}</h2>
            <p className="mt-4">{contact.emergency.description}</p>
            <a
              className="site-button mt-6"
              href={phoneHref(contact.emergency.phone)}
            >
              {contact.emergency.phone}
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
