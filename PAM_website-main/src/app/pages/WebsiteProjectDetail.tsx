import { Link, useParams } from "react-router";
import { useWebsiteContent } from "../portal/content";
import { WebsiteIntro } from "../components/WebsiteSections";
import { formatCurrency } from "../portal/utils";
export function WebsiteProjectDetail() {
  const { projectId } = useParams();
  const { content, loading, error } = useWebsiteContent();
  const project = content.projects.find((item) => item.id === projectId);
  if (loading)
    return (
      <div className="site-container site-section" role="status">
        Loading project…
      </div>
    );
  if (error)
    return (
      <div className="site-container site-section" role="alert">
        <h1>Unable to load this project.</h1>
        <p className="my-6">Please try again later.</p>
        <Link className="site-link" to="/projects">
          Back to projects
        </Link>
      </div>
    );
  if (!project)
    return (
      <div className="site-container site-section">
        <p className="site-eyebrow">Project unavailable</p>
        <h1>This project isn’t published.</h1>
        <Link className="site-link mt-8" to="/projects">
          Back to projects
        </Link>
      </div>
    );
  return (
    <div>
      <WebsiteIntro eyebrow={project.category} title={project.title}>
        <Link to="/projects" className="site-link">
          Back to all projects
        </Link>
      </WebsiteIntro>
      <section className="site-section">
        <div className="site-container grid md:grid-cols-[1.5fr_1fr] gap-6 md:gap-10">
          <div>
            {project.image && (
              <img
                src={project.image}
                alt={project.title}
                className="w-full max-h-[520px] object-cover mb-8"
              />
            )}
            <h2>Project overview</h2>
            {project.description && (
              <p className="site-prose mt-6 whitespace-pre-line">
                {project.description}
              </p>
            )}
          </div>
          <aside className="border-t-2 border-[#b48b20] pt-6">
            <h3>Project details</h3>
            <dl className="mt-6 space-y-5">
              {Object.entries({
                Category: project.category,
                Location: project.location,
                Year: project.details?.year,
                Duration: project.details?.duration,
                Size: project.details?.size,
                Client: project.client,
                Budget:
                  project.budget !== undefined
                    ? formatCurrency(project.budget)
                    : undefined,
              })
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-stone-600">{label}</dt>
                    <dd className="mt-1 font-medium break-words">{value}</dd>
                  </div>
                ))}
            </dl>
            <Link
              to={`/contact?project=${encodeURIComponent(project.title)}`}
              className="site-button mt-8"
            >
              Discuss a Similar Project
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
