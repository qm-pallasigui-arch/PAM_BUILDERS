import { WebsiteIntro } from "../components/WebsiteSections";
import { CONTACT_EMAIL, PRIVACY_VERSION } from "../../shared/inquiry";

export function Privacy() {
  return (
    <div>
      <WebsiteIntro eyebrow="Privacy" title="Inquiry privacy notice">
        <p>Draft for the owner to review before publication.</p>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container site-prose max-w-3xl">
          <p>
            PAM Builders Construction Corporation collects your name, mobile
            number, email, project type, project location, message, and consent
            when you send an inquiry. These details are used to respond and
            discuss your project.
          </p>
          <p>
            Your inquiry is emailed to PAM Builders through Resend, our email
            delivery provider. The website uses a short-lived, hashed network
            identifier to limit spam. Booking opens Google Calendar in a new
            tab; information entered there is handled by Google and PAM Builders
            for arranging your consultation.
          </p>
          <p>
            An unfinished inquiry is saved in this browser tab to help you
            return to it. It is not submitted until you choose Send an Inquiry.
            Use Clear draft to remove it; it is also cleared after successful
            sending. Drafts older than 24 hours are discarded when you return to
            the form. Privacy consent is not saved with the draft.
          </p>
          <p>
            Please share only what is needed for your inquiry. To ask about your
            information, request a correction or deletion, or withdraw consent,
            email{" "}
            <a
              className="underline break-words"
              href={`mailto:${CONTACT_EMAIL}`}
            >
              {CONTACT_EMAIL}
            </a>
            .
          </p>
          <p>
            <strong>Owner review needed:</strong> confirm access permissions,
            retention and deletion periods for inquiries and service logs,
            provider arrangements, and the process for handling privacy requests
            before this notice is approved.
          </p>
          <p className="text-sm">Notice version: {PRIVACY_VERSION}</p>
        </div>
      </section>
    </div>
  );
}
