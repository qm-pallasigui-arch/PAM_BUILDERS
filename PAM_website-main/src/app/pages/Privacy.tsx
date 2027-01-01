import { WebsiteIntro } from "../components/WebsiteSections";
import { CONTACT_EMAIL, PRIVACY_VERSION } from "../../shared/inquiry";

export function Privacy() {
  return (
    <div>
      <WebsiteIntro eyebrow="Privacy" title="Inquiry privacy notice">
        <p>
          How PAM Builders collects and uses information you provide with a
          project inquiry.
        </p>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container site-prose max-w-3xl">
          <p><strong>Draft for owner review before public launch.</strong></p>
          <p>
            PAM Builders Construction Corporation collects your name, mobile
            number, email, project type, project location, optional budget
            range, target timeline, message, and consent when you send an
            inquiry. Photos and PDFs are temporarily uploaded to private
            Vercel Blob storage while the inquiry is processed; they are not
            saved in the website database. Files are deleted from temporary
            storage after processing. Unsubmitted files are included in a
            daily cleanup after they are 24 hours old.
          </p>
          <p>
            Your inquiry is emailed to PAM Builders through Resend, our email
            delivery provider. Attached files are also sent through that email
            provider and may remain in the recipient's mailbox. The website
            uses short-lived, hashed network identifiers to limit spam and to
            enforce temporary upload limits.
            Booking opens Google Calendar in a new tab; information entered
            there is handled by Google and PAM Builders for arranging your
            consultation.
          </p>
          <p>
            Form entries are saved temporarily in this browser tab so you can
            continue later. Entries older than 24 hours are discarded when the
            form is opened again. Attached files and privacy consent are not
            saved. Use Clear saved inquiry to remove the stored entries; they
            are also removed after successful submission.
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
          <p className="text-sm">Notice version: {PRIVACY_VERSION}</p>
        </div>
      </section>
    </div>
  );
}
