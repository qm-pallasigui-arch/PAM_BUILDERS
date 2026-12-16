import { Link, useParams } from "react-router";
import {
  InquiryCTA,
  WebsiteIntro,
} from "../components/WebsiteSections";
import { inquiryUrl, services } from "../website/services";

export function ServiceDetail() {
  const { serviceId } = useParams();
  const service = services.find((item) => item.id === serviceId);

  if (!service) {
    return (
      <div>
        <WebsiteIntro eyebrow="Service unavailable" title="Explore our services">
          <Link className="site-link" to="/services">
            Back to all services
          </Link>
        </WebsiteIntro>
      </div>
    );
  }

  return (
    <div>
      <WebsiteIntro eyebrow={service.group} title={service.title}>
        <p>{service.description}</p>
        <Link className="site-link mt-3" to="/services">
          All services
        </Link>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">Helpful starting point</p>
              <h2>What to share in a first conversation</h2>
              <p>
                Share what you already know. These details help us understand
                your project; you do not need to have everything ready.
              </p>
            </div>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {service.helpfulDetails.map((detail) => (
              <li
                className="border border-stone-200 bg-white p-4"
                key={detail}
              >
                {detail}
              </li>
            ))}
          </ul>
          <Link className="site-link mt-5" to={inquiryUrl(service.title)}>
            Discuss this service
          </Link>
        </div>
      </section>
      <InquiryCTA serviceName={service.title} />
    </div>
  );
}
