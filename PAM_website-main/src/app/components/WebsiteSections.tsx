import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { BookingButton } from "./BookingButton";
import { inquiryUrl, processSteps } from "../website/services";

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

export function InquiryCTA({ serviceName }: { serviceName?: string } = {}) {
  return (
    <section className="site-section site-cta">
      <div className="site-container flex flex-wrap items-center justify-between gap-5">
        <div className="max-w-xl">
          <h2>
            {serviceName
              ? `Ready to discuss your ${serviceName} project?`
              : "Ready to discuss your project?"}
          </h2>
          <p className="mt-3">
            {serviceName
              ? `Choose a consultation or send details about your ${serviceName} project.`
              : "Choose a consultation or send your project details."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <BookingButton />
          <Link
            className="site-link"
            to={serviceName ? inquiryUrl(serviceName) : "/contact"}
          >
            {serviceName ? "Discuss this service" : "Send an Inquiry"}{" "}
            <ArrowRight aria-hidden="true" size={18} />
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
