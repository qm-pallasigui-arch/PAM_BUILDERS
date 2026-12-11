import type { ReactNode } from "react";
import { Link } from "react-router";
import { publicAsset, isSampleProject } from "../website/publicContent";
import type { WebsiteProject } from "../portal/content";
import { formatCurrency } from "../portal/utils";

export function WebsiteProjectCard({
  project,
  color,
  footer,
}: {
  project: WebsiteProject;
  color: string;
  footer?: ReactNode;
}) {
  return (
    <article
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border bg-white shadow-sm"
      style={{ borderTop: `5px solid ${color}` }}
    >
      {publicAsset(project.image) ? (
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="h-64 w-full object-cover"
        />
      ) : null}
      <div className="flex-1 space-y-3 p-6">
        {footer && isSampleProject(project) && <p className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">Sample project. Replace its title or description with real project details to make it eligible for the public portfolio.</p>}
        <p className="text-sm text-gray-500">{project.category}</p>
        <h2 className="break-words text-xl font-semibold text-gray-900">
          {project.title}
        </h2>
        <p className="whitespace-pre-line break-words text-gray-600">
          {project.description}
        </p>
        {project.details && (
          <dl className="grid grid-cols-3 gap-3 border-t pt-3 text-sm">
            {(["year", "duration", "size"] as const).map(
              (key) =>
                project.details?.[key] && (
                  <div key={key}>
                    <dt className="capitalize text-gray-500">{key}</dt>
                    <dd className="break-words font-medium text-gray-800">
                      {project.details[key]}
                    </dd>
                  </div>
                ),
            )}
          </dl>
        )}
        <dl className="space-y-2 text-sm">
          {project.client && (
            <div>
              <dt className="text-gray-500">Client</dt>
              <dd className="font-medium">{project.client}</dd>
            </div>
          )}
          {project.location && (
            <div>
              <dt className="text-gray-500">Location</dt>
              <dd className="font-medium">{project.location}</dd>
            </div>
          )}
          {project.budget !== undefined && (
            <div>
              <dt className="text-gray-500">Budget</dt>
              <dd className="text-lg font-semibold">
                {formatCurrency(project.budget)}
              </dd>
            </div>
          )}
        </dl>
      </div>
      {!footer && <div className="px-6 pb-6"><Link className="site-link" to={`/projects/${encodeURIComponent(project.id)}`} aria-label={`View ${project.title}`}>View project details</Link></div>}
      {footer && <div className="border-t bg-gray-50 px-6 py-4">{footer}</div>}
    </article>
  );
}
