import { Link } from "react-router";
import { WebsiteArrow } from "../components/WebsiteArrow";
import {
  InquiryCTA,
  ProcessSteps,
  WebsiteIntro,
} from "../components/WebsiteSections";
import { services, serviceChoices, inquiryUrl } from "../website/services";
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
          {serviceChoices.map((choice) => (
            <a key={choice.id} href={`#${choice.id}`}>
              {choice.title}
            </a>
          ))}
        </nav>
      </div>
      {serviceChoices.map((choice) => (
        <section
          key={choice.id}
          id={choice.id}
          className="service-cards border-b border-stone-200"
        >
          <div>
            <div className="site-section-heading service-cards-heading">
              <div>
                <h2>{choice.title}</h2>
                <p className="site-service-category">{choice.group}</p>
              </div>
            </div>
            <div className="service-cards-grid">
              {services
                .filter((service) => service.group === choice.group)
                .map((service) => (
                  <article
                    key={service.id}
                    id={service.id}
                    className="service-card"
                  >
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <ul>
                      {service.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>
                    <div className="service-card-actions">
                      <Link
                        to={inquiryUrl(service.title)}
                        className="service-card-button"
                        aria-label={`Discuss ${service.title}`}
                      >
                        Discuss this service <WebsiteArrow />
                      </Link>
                      <Link
                        to={`/services/${service.id}`}
                        className="service-card-more"
                        aria-label={`Learn about ${service.title}`}
                      >
                        Service details <WebsiteArrow />
                      </Link>
                    </div>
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
