import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { useWebsiteContent } from "../portal/content";
import { phoneHref } from "../components/ContentCards";
import { BookingButton } from "../components/BookingButton";
import {
  emptyInquiry,
  readInquiryDraft,
  saveInquiryDraft,
} from "../website/inquiryDraft";
import {
  CONTACT_EMAIL,
  PROJECT_TYPES,
  inquirySchema,
} from "../../shared/inquiry";

const emptyForm = emptyInquiry;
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
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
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
  const change = (key: keyof typeof form, value: string | boolean) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
    setSuccess(false);
    setDraftNotice("");
  };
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
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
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
    } catch (failure) {
      setError(
        failure instanceof Error &&
          failure.name !== "AbortError" &&
          failure.message.startsWith("Too many")
          ? failure.message
          : "We could not confirm sending. Your details have been kept. Please try again or email us.",
      );
    } finally {
      window.clearTimeout(timeout);
      lock.current = false;
      setSubmitting(false);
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
                Prefer to write? All fields below are required.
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
                        <label htmlFor={key}>{label}</label>
                        <input
                          id={key}
                          name={key}
                          type={type}
                          autoComplete={autocomplete}
                          required
                          maxLength={max}
                          value={form[key]}
                          onChange={(event) => change(key, event.target.value)}
                          aria-invalid={!!errors[key]}
                          aria-describedby={describedBy(key)}
                        />
                        {fieldError(key)}
                      </div>
                    ))}
                    <div>
                      <label htmlFor="projectType">Project type</label>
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
                    <label htmlFor="projectLocation">Project location</label>
                    <input
                      id="projectLocation"
                      name="projectLocation"
                      autoComplete="off"
                      required
                      maxLength={200}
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
                    <label htmlFor="message">Message</label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      maxLength={4000}
                      rows={4}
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
                      Describe the work and any timeline you have in mind.
                      Please avoid sensitive personal information.
                    </p>
                    {fieldError("message")}
                  </div>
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
                        aria-describedby={
                          describedBy("consent") ?? "privacy-draft"
                        }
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
                      </label>
                    </div>
                    <p
                      id="privacy-draft"
                      className="mt-2 text-sm text-stone-600"
                    >
                      Privacy notice: draft for the owner to review.
                    </p>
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
                  {submitting ? "Sending your inquiry. Please wait." : ""}
                </p>
              </form>
              <p className="mt-4 text-sm text-stone-600">
                The team will review your details and contact you to discuss the
                scope.
              </p>
              <div className="inquiry-draft-controls">
                <p className="text-sm text-stone-600">
                  {draftSaved
                    ? "Your unfinished inquiry is saved in this tab for up to 24 hours."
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
                    setDraftNotice("Draft cleared.");
                    document.getElementById("name")?.focus();
                  }}
                >
                  Clear draft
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
