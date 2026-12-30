import type { ReactNode } from "react";
import { Link } from "react-router";
import { WebsiteArrow } from "./WebsiteArrow";
import { publicAsset, isSampleProject } from "../website/publicContent";
import type { WebsiteProject } from "../portal/content";
import { formatCurrency } from "../portal/utils";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { projectPhotos } from "../website/projectPresentation";

// Labels and alternative text supplied in the owner's card reference.
const referenceCards: Record<
  string,
  { tag: string; alt: string; label?: string }
> = {
  "barlington-place": {
    tag: "Residential",
    alt: "Two-storey house with wood slat screens",
  },
  "limcoa-food-processing-plant": {
    tag: "Industrial",
    alt: "Food plant with yellow and blue facade",
  },
  "pool-repair-waterproofing": {
    tag: "Repair",
    alt: "Lit swimming pool at night",
    label: "Pool Repair and Waterproofing",
  },
};

export function WebsiteProjectCard({
  project,
  color,
  footer,
}: {
  project: WebsiteProject;
  color: string;
  footer?: ReactNode;
}) {
  const coverPhoto = project.gallery?.find(
    (photo) => photo.src === project.image,
  );
  if (!footer) {
    const photos = projectPhotos(project);
    const cover = photos[0];
    const reference = referenceCards[project.id];
    const tag = reference?.tag || project.category;
    return (
      <Link
        className="project-card"
        to={`/projects/${encodeURIComponent(project.id)}`}
        aria-label={`View project: ${reference?.label || project.title}`}
      >
        <span className="project-card-media">
          {cover && (
            <img
              src={cover.src}
              alt={reference?.alt || cover.alt}
              width={cover.width}
              height={cover.height}
              loading="lazy"
              decoding="async"
            />
          )}
          <span className="project-card-count">
            {photos.length} {photos.length === 1 ? "photo" : "photos"}
          </span>
        </span>
        <span className="project-card-body">
          {tag && <span className="project-card-tag">{tag}</span>}
          <span className="project-card-name">{project.title}</span>
          <span className="project-card-cta">
            View project
            <WebsiteArrow />
          </span>
        </span>
      </Link>
    );
  }

  return (
    <article
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border bg-white shadow-sm"
      style={{ borderTop: `5px solid ${color}` }}
    >
      {publicAsset(project.image) ? (
        <ImageWithFallback
          src={project.image}
          alt={coverPhoto?.alt || project.title}
          width={coverPhoto?.width}
          height={coverPhoto?.height}
          loading="lazy"
          decoding="async"
          className="h-64 w-full object-cover"
        />
      ) : null}
      <div className="flex-1 space-y-3 p-6">
        {footer && isSampleProject(project) && (
          <p className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            Sample project. Replace its title or description with real project
            details to make it eligible for the public portfolio.
          </p>
        )}
        {project.category && (
          <p className="text-sm text-gray-500">{project.category}</p>
        )}
        <h2 className="break-words text-xl font-semibold text-gray-900">
          {project.title}
        </h2>
        {project.description && (
          <p className="whitespace-pre-line break-words text-gray-600">
            {project.description}
          </p>
        )}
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
      {!footer && (
        <div className="px-6 pb-6">
          <Link
            className="site-link"
            to={`/projects/${encodeURIComponent(project.id)}`}
            aria-label={`View ${project.title}`}
          >
            View project details
          </Link>
        </div>
      )}
      {footer && <div className="border-t bg-gray-50 px-6 py-4">{footer}</div>}
    </article>
  );
}
