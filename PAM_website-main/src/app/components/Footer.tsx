import { Link } from "react-router";
import { useWebsiteContent } from "../portal/content";
import { CONTACT_EMAIL } from "../../shared/inquiry";
import { phoneHref } from "./ContentCards";
import { whatsappHref } from "../website/contactLinks";
export function Footer() {
  const { content } = useWebsiteContent();
  const cards = content.contact.cards;
  const phones = cards
    .filter((card) => card.kind === "phone")
    .flatMap((card) => card.lines);
  const emails = [CONTACT_EMAIL];
  const address = cards.find((card) => card.kind === "address");
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="site-footer-grid">
          <div>
            <Link to="/" aria-label="PAM Builders home">
              <h2>
                PAM Builders
                <span className="block text-sm font-normal tracking-normal mt-2 text-stone-300">
                  Construction Corporation
                </span>
              </h2>
            </Link>
            <p className="mt-4 max-w-xs text-stone-300">
              Design, construction, and improvements for the spaces you live and
              work in.
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <h3>Explore</h3>
            <ul>
              {[
                ["/services", "Our services"],
                ["/projects", "Projects"],
                ["/about", "About PAM"],
                ["/contact", "Discuss your project"],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h3>Contact</h3>
            {phones.map((phone) => (
              <div key={phone}>
                <a href={phoneHref(phone)}>{phone}</a>
              </div>
            ))}
            {emails.map((email) => (
              <div key={email}>
                <a href={`mailto:${email}`}>{email}</a>
              </div>
            ))}
            {whatsappHref && (
              <div>
                <a href={whatsappHref} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              </div>
            )}
            {address && (
              <p className="mt-3 text-stone-300">{address.lines.join(", ")}</p>
            )}
          </div>
        </div>
        <div className="site-footer-bottom">
          <span>
            &copy; {new Date().getFullYear()} PAM Builders Construction
            Corporation.
          </span>
          <Link to="/privacy">Privacy notice</Link>
          <Link to="/portal/login">Staff portal</Link>
        </div>
      </div>
    </footer>
  );
}
