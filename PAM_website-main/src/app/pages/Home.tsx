import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { InquiryCTA, ProcessSteps } from "../components/WebsiteSections";
import { WebsiteProjectCard } from "../components/WebsiteProjectCard";
import { useWebsiteContent } from "../portal/content";
import { BookingButton } from "../components/BookingButton";
export function Home() {
  const { content, loading, error } = useWebsiteContent();
  const projects = [...content.projects]
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);
  return (
    <div>
      <section className="site-hero">
        <div className="site-container site-hero-grid">
          <div>
            <p className="site-eyebrow">
              PAM Builders Construction Corporation
            </p>
            <h1>
              Spaces built
              <br />
              around your plans.
            </h1>
            <p className="site-hero-copy">
              Design and construction for homes, workplaces, and the spaces in
              between. Tell us what you have in mind. We’ll help define the next
              step.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BookingButton />
              <Link
                to="/services"
                className="site-button site-button-secondary"
              >
                Explore Services
              </Link>
            </div>
          </div>
          <div className="site-hero-aside">
            <p className="site-eyebrow">From an idea to a place of your own</p>
            {[
              ["Plan & build", "plan-build"],
              ["Improve & finish", "improve-finish"],
              ["Specialist works", "specialist-works"],
            ].map(([title, id]) => (
              <Link key={id} to={`/services#${id}`}>
                <span>{title}</span>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            ))}
            <p className="mt-6 text-sm text-stone-600">
              Based in Marikina City. Contact us to discuss your project
              location and scope.
            </p>
          </div>
        </div>
      </section>
      {!loading && !error && projects.length > 0 && (
        <section className="site-section">
          <div className="site-container">
            <div className="site-section-heading">
              <div>
                <p className="site-eyebrow">Our work</p>
                <h2>Selected projects</h2>
              </div>
              <Link to="/projects" className="site-link">
                Explore projects <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="site-service-grid">
              {projects.map((project) => (
                <WebsiteProjectCard
                  key={project.id}
                  project={project}
                  color="#edbd32"
                />
              ))}
            </div>
            <BookingButton className="mt-8" />
          </div>
        </section>
      )}
      <section className="site-section">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">Our services</p>
              <h2>The right scope for your space.</h2>
            </div>
            <p>
              Start from the stage you’re at, whether you have an empty site, a
              set of plans, or a space ready for change.
            </p>
          </div>
          <div className="site-service-grid">
            {[
              {
                title: "Plan & build",
                description:
                  "Design and build, building plans, and general construction for a new project.",
                to: "plan-build",
              },
              {
                title: "Improve & finish",
                description:
                  "Renovation and interior fit-outs to make an existing space work better.",
                to: "improve-finish",
              },
              {
                title: "Specialist works",
                description:
                  "Masonry, tiling, painting, and waterproofing for a defined scope of work.",
                to: "specialist-works",
              },
            ].map((service) => (
              <article className="site-service-card" key={service.to}>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <Link to={`/services#${service.to}`} className="site-link">
                  Explore {service.title.toLowerCase()}{" "}
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </article>
            ))}
          </div>
          <BookingButton className="mt-8" />
        </div>
      </section>
      <section className="site-section bg-[#f0f1ea]">
        <div className="site-container">
          <div className="site-section-heading">
            <div>
              <p className="site-eyebrow">Getting started</p>
              <h2>A clear way forward.</h2>
            </div>
          </div>
          <ProcessSteps />
        </div>
      </section>
      <section className="site-section">
        <div className="site-container grid md:grid-cols-2 gap-10 md:gap-20">
          <div>
            <p className="site-eyebrow">About PAM</p>
            <h2>
              Good work starts
              <br />
              with understanding.
            </h2>
          </div>
          <div className="site-prose">
            <p>
              PAM Builders is a general contractor and construction management
              company based in Marikina City. Our work brings planning,
              construction, and finishing together around the needs of each
              project.
            </p>
            <p>
              We start by understanding how you want to use your space, then
              discuss the scope and practical steps needed to move it forward.
            </p>
            <Link to="/about" className="site-link mt-5">
              Meet PAM Builders <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </section>
      <InquiryCTA />
    </div>
  );
}
