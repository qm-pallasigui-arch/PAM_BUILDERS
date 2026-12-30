import seed from "../portal/initialContent.json";
import type { WebsiteContent, WebsiteProject } from "../portal/content";
import { approvedProjectAssetUrls } from "./approvedProjects";

// Legacy sample entries may still exist in an already seeded database.
export function isSampleProject(
  project: Pick<WebsiteProject, "id" | "title" | "description">,
) {
  return seed.projects.some(
    (sample) =>
      sample.id === project.id &&
      sample.title === project.title &&
      sample.description === project.description,
  );
}

export function publicAsset(url: string) {
  return approvedProjectAssetUrls.has(url) ||
    /^\/api\/portal\/assets\/\d+$/.test(url) ||
    (url.length <= 2_800_000 &&
      /^data:image\/(?:jpeg|png|webp);base64,(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
        url,
      ))
    ? url
    : "";
}

export function preparePublicContent(content: WebsiteContent): WebsiteContent {
  return {
    ...content,
    projects: content.projects
      .filter(
        (project) => project.published !== false && !isSampleProject(project),
      )
      .map((project) => ({
        ...project,
        image: publicAsset(project.image),
        gallery: project.gallery
          ?.map((photo) => ({ ...photo, src: publicAsset(photo.src) }))
          .filter((photo) => photo.src),
        caseStudy: project.caseStudy
          ? {
              ...project.caseStudy,
              beforeImage: publicAsset(project.caseStudy.beforeImage ?? ""),
              afterImage: publicAsset(project.caseStudy.afterImage ?? ""),
            }
          : undefined,
      })),
    leadership: content.leadership.map((person) => ({
      ...person,
      image: publicAsset(person.image),
      experience: /^\d+\+ years (in construction|in project management)$/.test(
        person.experience,
      )
        ? ""
        : person.experience,
    })),
    contact: {
      ...content.contact,
      cards: content.contact.cards.map((card) => ({
        ...card,
        note: card.note === "We'll respond within 24 hours" ? "" : card.note,
      })),
      emergency: {
        ...content.contact.emergency,
        enabled:
          content.contact.emergency.enabled &&
          content.contact.emergency.description !==
            "We offer 24/7 emergency response for urgent construction issues",
      },
    },
  };
}
