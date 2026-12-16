import { test } from "node:test";
import assert from "node:assert/strict";
import seed from "../src/app/portal/initialContent.json";
import {
  preparePublicContent,
  publicAsset,
} from "../src/app/website/publicContent";
import type { WebsiteContent } from "../src/app/portal/content";
import { projectProgressSummary } from "../src/app/portal/utils";
import type { ProgressReport } from "../src/app/portal/types";

test("public portfolio hides untouched samples and drafts while retaining real published entries", () => {
  const input = structuredClone(seed) as WebsiteContent;
  const real = {
    ...input.projects[0],
    id: "real-project",
    title: "Verified project",
    image: "/api/portal/assets/21",
    serviceIds: ["renovation"],
    caseStudy: {
      scope: "Verified scope",
      challenges: "Verified challenge",
      beforeImage: "/api/portal/assets/22",
      afterImage: "/api/portal/assets/23",
    },
  };
  input.projects.push(real, { ...real, id: "draft", published: false });
  const result = preparePublicContent(input);
  assert.deepEqual(
    result.projects.map((project) => project.id),
    ["real-project"],
  );
  assert.equal(result.projects[0].image, "/api/portal/assets/21");
  assert.deepEqual(result.projects[0].serviceIds, ["renovation"]);
  assert.equal(result.projects[0].caseStudy?.scope, "Verified scope");
  assert.equal(result.projects[0].caseStudy?.beforeImage, "/api/portal/assets/22");
  assert.equal(result.projects[0].caseStudy?.afterImage, "/api/portal/assets/23");
  assert.equal(input.projects.length, seed.projects.length + 2);
});

test("legacy stock images and unverified default claims never return to public pages", () => {
  const input = structuredClone(seed) as WebsiteContent;
  input.contact.emergency.enabled = true;
  input.contact.cards[1].note = "We'll respond within 24 hours";
  input.leadership[0].experience = "35+ years in construction";
  const result = preparePublicContent(input);
  assert.equal(result.contact.emergency.enabled, false);
  assert.equal(result.contact.cards[1].note, "");
  assert.equal(result.leadership[0].experience, "");
  assert.equal(publicAsset("https://images.unsplash.com/sample"), "");
  assert.equal(publicAsset("/api/portal/assets/21"), "/api/portal/assets/21");
  assert.equal(
    publicAsset("data:image/png;base64,iVBORw0KGgo="),
    "data:image/png;base64,iVBORw0KGgo=",
  );
  assert.equal(publicAsset("data:image/svg+xml;base64,PHN2Zz4="), "");
});

test("progress distinguishes missing reports, actual zero, pending reports, and completed status", () => {
  const project = { id: 1, status: "ongoing" as const };
  const reports = [
    { id: 1, projectId: 1, percentComplete: 0, approvalStatus: "approved" },
    { id: 2, projectId: 1, percentComplete: 70, approvalStatus: "pending" },
  ] as ProgressReport[];
  assert.equal(
    projectProgressSummary(project, []),
    "No approved progress report",
  );
  assert.equal(
    projectProgressSummary(project, reports),
    "0% approved progress",
  );
  assert.equal(
    projectProgressSummary({ ...project, status: "completed" }, []),
    "Project completed",
  );
});
