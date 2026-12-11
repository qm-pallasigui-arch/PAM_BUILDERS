import { useState } from "react";
import { useWebsiteContent } from "../portal/content";
import { Link } from "react-router";
import { WebsiteProjectCard } from "../components/WebsiteProjectCard";
import { InquiryCTA, WebsiteIntro } from "../components/WebsiteSections";
export function Projects() {
  const { content, loading, error } = useWebsiteContent();
  const [category, setCategory] = useState("");
  const projects = [...content.projects]
    .filter((project) => !category || project.category === category)
    .sort((a, b) => a.order - b.order);
  const categories = [
    ...new Set(content.projects.map((project) => project.category)),
  ];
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
        <p>
          Explore the scope, details, and approach behind our published
          projects.
        </p>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container">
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
              <div
                className="site-filter mb-8"
                role="group"
                aria-label="Filter projects by category"
              >
                <button
                  aria-pressed={!category}
                  onClick={() => setCategory("")}
                >
                  All projects
                </button>
                {categories.map((item) => (
                  <button
                    key={item}
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <p role="status" className="text-sm text-stone-600 mb-6">
                {projects.length}{" "}
                {projects.length === 1 ? "project" : "projects"}
              </p>
              <div className="site-service-grid">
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
