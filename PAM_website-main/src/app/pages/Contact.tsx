import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { useWebsiteContent } from "../portal/content";
import { phoneHref } from "../components/ContentCards";
import { WebsiteIntro } from "../components/WebsiteSections";
import { services } from "../website/services";

export function Contact() {
  const { content } = useWebsiteContent();
  const contact = content.contact;
  const [params] = useSearchParams();
  const requestedService = params.get("service") ?? "";
  const projectReference = params.get("project") ?? "";
  const options = [
    ...new Set([
      ...services.map((service) => service.title),
      ...contact.projectTypes,
      "Not sure yet",
    ]),
  ];
  const selectedService = options.includes(requestedService)
    ? requestedService
    : "";
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    projectType: selectedService,
    message: projectReference
      ? `I'm interested in a project similar to ${projectReference}.\n\n`
      : "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  useEffect(() => {
    setForm((current) => ({ ...current, projectType: selectedService }));
  }, [selectedService]);
  useEffect(() => {
    if (error || success) feedback.current?.focus();
  }, [error, success]);
  const phoneMessage = (value: string) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 7 && digits.length <= 15
      ? ""
      : "Enter a phone number with 7–15 digits.";
  };
  const change = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setSuccess(false);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (lock.current) return;
    const invalid = phoneMessage(form.phone);
    setPhoneError(invalid);
    if (invalid) {
      phoneInput.current?.focus();
      return;
    }
    setError("");
    setSuccess(false);
    if (import.meta.env.MODE === "demo") {
      setError(
        "This preview does not send inquiries. Your details are still here; use the phone or email links to contact PAM directly.",
      );
      return;
    }
    lock.current = true;
    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          phone: form.phone.replace(/\D/g, ""),
          honeypot,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success !== true)
        throw new Error(
          "We couldn’t confirm delivery. Your details have been kept. Please try again or contact us by phone or email.",
        );
      setSuccess(true);
      setForm({
        name: "",
        email: "",
        phone: "",
        projectType: selectedService,
        message: "",
      });
      setHoneypot("");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to send your inquiry. Please try again or contact us directly.",
      );
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };
  return (
    <div>
      <WebsiteIntro eyebrow="Contact PAM" title="Let’s discuss your project.">
        <p>
          Tell us about your property, the work you have in mind, and your
          preferred timeline. You don’t need a finished plan to start a
          conversation.
        </p>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container grid lg:grid-cols-[1.4fr_1fr] gap-12 lg:gap-20">
          <div>
            <h2 className="mb-4">Start with the details.</h2>
            <p className="text-stone-600 mb-8">
              After receiving your inquiry, the team can follow up to clarify
              the scope and discuss the next steps. All fields below are
              required.
            </p>
            {(error || success) && (
              <div
                ref={feedback}
                tabIndex={-1}
                role={error ? "alert" : "status"}
                className={`mb-6 border-l-4 p-5 ${error ? "border-red-700 bg-red-50 text-red-900" : "border-green-700 bg-green-50 text-green-900"}`}
              >
                {error ||
                  "Your inquiry has been sent. Thank you for sharing your plans with PAM Builders."}
              </div>
            )}
            <form className="site-form space-y-6" onSubmit={submit}>
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="website">Leave this blank</label>
                <input
                  id="website"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
              <fieldset disabled={submitting} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name">Full name</label>
                    <input
                      id="name"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={120}
                      value={form.name}
                      onChange={(event) => change("name", event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="email">Email address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={form.email}
                      onChange={(event) => change("email", event.target.value)}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="phone">Phone number</label>
                    <input
                      ref={phoneInput}
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      maxLength={30}
                      placeholder="09XX XXX XXXX"
                      value={form.phone}
                      aria-invalid={!!phoneError}
                      aria-describedby={phoneError ? "phone-error" : undefined}
                      onBlur={() =>
                        setPhoneError(
                          form.phone ? phoneMessage(form.phone) : "",
                        )
                      }
                      onChange={(event) => {
                        change("phone", event.target.value);
                        setPhoneError("");
                      }}
                    />
                    {phoneError && (
                      <p id="phone-error" role="alert" className="text-sm mt-2">
                        {phoneError}
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="projectType">Service or project type</label>
                    <select
                      id="projectType"
                      name="projectType"
                      required
                      value={form.projectType}
                      onChange={(event) =>
                        change("projectType", event.target.value)
                      }
                    >
                      <option value="">Choose a service</option>
                      {options.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="message">Tell us about your project</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    maxLength={4000}
                    rows={6}
                    aria-describedby="message-help"
                    value={form.message}
                    onChange={(event) => change("message", event.target.value)}
                  />
                  <p id="message-help" className="text-sm text-stone-600 mt-2">
                    Include the site location, type of work, and any timeline or
                    budget you have in mind.
                  </p>
                </div>
                <p className="text-sm text-stone-600">
                  Please include contact details we can use to respond to this
                  inquiry.
                </p>
                <button
                  type="submit"
                  className="site-button w-full sm:w-auto"
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting ? "Sending inquiry…" : "Send Project Inquiry"}
                </button>
              </fieldset>
            </form>
          </div>
          <aside className="border-t-2 border-[#b48b20] pt-6">
            <p className="site-eyebrow">Prefer a conversation?</p>
            <h2 className="mb-8">Reach us directly.</h2>
            <div className="divide-y divide-stone-200">
              {contact.cards.map((card) => (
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
                    <p className="text-sm text-stone-600 mt-2">{card.note}</p>
                  )}
                </section>
              ))}
            </div>
          </aside>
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
