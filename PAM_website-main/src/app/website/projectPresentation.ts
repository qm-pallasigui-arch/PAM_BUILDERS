import type { WebsiteProject } from "../portal/content";
import { publicAsset } from "./publicContent";

export type ProjectPhoto = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export function projectPhotos(project: WebsiteProject): ProjectPhoto[] {
  const gallery = (project.gallery ?? []).filter((photo) =>
    publicAsset(photo.src),
  );
  const cover = publicAsset(project.image);
  const photos: ProjectPhoto[] = cover
    ? [
        gallery.find((photo) => photo.src === cover) ?? {
          src: cover,
          alt: project.title,
        },
        ...gallery,
      ]
    : gallery;
  return photos.filter(
    (photo, index) =>
      photos.findIndex((item) => item.src === photo.src) === index,
  );
}

// Show a house, an industrial site and specialist repair work on the home page.
const featuredIds = [
  "barlington-place",
  "limcoa-food-processing-plant",
  "pool-repair-waterproofing",
];
export function featuredProjects(projects: WebsiteProject[]) {
  const published = projects.filter((project) => project.published !== false);
  const selected = featuredIds.flatMap(
    (id) => published.find((project) => project.id === id) ?? [],
  );
  return [
    ...selected,
    ...published
      .filter((project) => !selected.includes(project))
      .sort((a, b) => a.order - b.order),
  ].slice(0, 3);
}
