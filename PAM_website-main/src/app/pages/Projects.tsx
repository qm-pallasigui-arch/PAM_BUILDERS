import { useState } from "react";
import { useWebsiteContent } from "../portal/content";
import { Link } from "react-router";
import { WebsiteProjectCard } from "../components/WebsiteProjectCard";
import { InquiryCTA, WebsiteIntro } from "../components/WebsiteSections";
import { services } from "../website/services";
export function Projects() {
  const { content, loading, error } = useWebsiteContent();
  const [category, setCategory] = useState("");
  const [serviceId, setServiceId] = useState("");
  const projects = [...content.projects]
    .filter(
      (project) =>
        (!category || project.category === category) &&
        (!serviceId || project.serviceIds?.includes(serviceId)),
    )
    .sort((a, b) => a.order - b.order);
  const categories = [
    ...new Set(
      content.projects.map((project) => project.category).filter(Boolean),
    ),
  ];
  const availableServices = services.filter((service) =>
    content.projects.some((project) =>
      project.serviceIds?.includes(service.id),
    ),
  );
  if (!loading && !error && !content.projects.length)
    return (
      <div>
        <WebsiteIntro eyebrow="Our work" title="Project portfolio">
          <p>
            Our portfolio is being prepared. Explore our services or ask the
            team about experience relevant to your project.
          </p>
          <Link to="/services" className="site-link mt-3">
            Explore our services
          </Link>
        </WebsiteIntro>
        <InquiryCTA />
      </div>
    );
  return (
    <div>
      <WebsiteIntro eyebrow="Our work" title="A closer look at each project.">
        <p>Explore selected PAM Builders projects.</p>
      </WebsiteIntro>
      <section className="project-cards">
        <div className="project-cards-wrap">
          {loading ? (
            <p role="status">Loading projects…</p>
          ) : error ? (
            <div role="alert" className="site-empty">
              <h2>Projects are temporarily unavailable.</h2>
              <p>Please try again, or contact us to discuss relevant work.</p>
              <button
                className="site-button site-button-secondary"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              {(categories.length > 0 || availableServices.length > 0) && (
                <div
                  className="site-filter mb-8"
                  role="group"
                  aria-label="Filter projects"
                >
                  <button
                    aria-pressed={!category && !serviceId}
                    onClick={() => {
                      setCategory("");
                      setServiceId("");
                    }}
                  >
                    All projects
                  </button>
                  {categories.map((item) => (
                    <button
                      key={item}
                      aria-pressed={category === item}
                      onClick={() => {
                        setCategory(item);
                        setServiceId("");
                      }}
                    >
                      {item}
                    </button>
                  ))}
                  {availableServices.map((service) => (
                    <button
                      key={service.id}
                      aria-pressed={serviceId === service.id}
                      onClick={() => {
                        setCategory("");
                        setServiceId(service.id);
                      }}
                    >
                      {service.title}
                    </button>
                  ))}
                </div>
              )}
              <p role="status" className="text-sm text-stone-600 mb-6">
                {projects.length}{" "}
                {projects.length === 1 ? "project" : "projects"}
              </p>
              {projects.length === 0 && (
                <div className="site-empty">
                  <h2>No projects match this filter.</h2>
                  <button
                    className="site-button site-button-secondary"
                    onClick={() => {
                      setCategory("");
                      setServiceId("");
                    }}
                  >
                    Show all projects
                  </button>
                </div>
              )}
              <div className="project-cards-grid">
                {projects.map((project) => (
                  <WebsiteProjectCard
                    key={project.id}
                    project={project}
                    color="#edbd32"
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
      <InquiryCTA />
    </div>
  );
}
