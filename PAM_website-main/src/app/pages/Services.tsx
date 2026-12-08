import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import {
  InquiryCTA,
  ProcessSteps,
  WebsiteIntro,
} from "../components/WebsiteSections";
import { services, serviceGroups, inquiryUrl } from "../website/services";
const groupId = (group: string) =>
  group.toLowerCase().replace(" & ", "-").replaceAll(" ", "-");
export function Services() {
  return (
    <div>
      <WebsiteIntro
        eyebrow="Our services"
        title="From first plans to finishing details."
      >
        <p>
          Choose a complete project or a defined scope of work. We’ll discuss
          what your property needs and where PAM can help.
        </p>
      </WebsiteIntro>
      <div className="site-container pt-5">
        <nav aria-label="Service groups" className="site-filter">
          {serviceGroups.map((group) => (
            <a key={group} href={`#${groupId(group)}`}>
              {group}
            </a>
          ))}
        </nav>
      </div>
      {serviceGroups.map((group) => (
        <section
          key={group}
          id={groupId(group)}
          className="site-section border-b border-stone-200"
        >
          <div className="site-container">
            <div className="site-section-heading">
              <h2>{group}</h2>
            </div>
            <div className="site-service-grid">
              {services
                .filter((service) => service.group === group)
                .map((service) => (
                  <article
                    key={service.id}
                    id={service.id}
                    className="site-service-card"
                  >
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-stone-600 mb-4">
                      {service.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <Link
                      to={inquiryUrl(service.title)}
                      className="site-link"
                      aria-label={`Discuss ${service.title}`}
                    >
                      Discuss this service{" "}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </article>
                ))}
            </div>
          </div>
        </section>
      ))}
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">The next step</p>
              <h2>Before work begins.</h2>
            </div>
          </div>
          <ProcessSteps />
        </div>
      </section>
      <InquiryCTA />
    </div>
  );
}
