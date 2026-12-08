import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { BookingButton } from "./BookingButton";
import { processSteps } from "../website/services";

export function WebsiteIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="website-intro">
      <div className="site-container">
        <p className="site-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <div className="site-intro-copy">{children}</div>
      </div>
    </section>
  );
}

export function InquiryCTA() {
  return (
    <section className="site-section site-cta">
      <div className="site-container flex flex-wrap items-center justify-between gap-8">
        <div className="max-w-2xl">
          <p className="site-eyebrow">Your next project</p>
          <h2>Let’s talk about what you’re building.</h2>
          <p className="mt-4">
            A new space, an improvement, or a plan taking shape. Start with a
            conversation.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <BookingButton />
          <Link className="site-button site-button-secondary" to="/contact">
            Send an Inquiry <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ProcessSteps() {
  return (
    <ol className="site-process">
      {processSteps.map((step, index) => (
        <li key={step.title}>
          <span className="site-number" aria-hidden="true">
            0{index + 1}
          </span>
          <h3>{step.title}</h3>
          <p>{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
