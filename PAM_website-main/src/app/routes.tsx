import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router";
import { Home } from "./pages/Home";
import { Services } from "./pages/Services";
import { ServiceDetail } from "./pages/ServiceDetail";
import { Projects } from "./pages/Projects";
import { WebsiteProjectDetail } from "./pages/WebsiteProjectDetail";
import { About } from "./pages/About";
import { Privacy } from "./pages/Privacy";
import { Contact } from "./pages/Contact";
import { NotFound } from "./pages/NotFound";
import { Layout } from "./components/Layout";
import type { Role } from "./portal/types";

// Load portal-only pages and providers when a portal route is visited.
function protectedPortalPage(load: () => Promise<ComponentType>, roles: Role[]) {
  return {
    lazy: async () => {
      const [{ RoleRoute }, Page] = await Promise.all([
        import("./pages/portal/RoleRoute"),
        load(),
      ]);
      return { Component: () => <RoleRoute roles={roles}><Page /></RoleRoute> };
    },
  };
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "services", Component: Services },
      { path: "services/:serviceId", Component: ServiceDetail },
      { path: "projects", Component: Projects },
      { path: "projects/:projectId", Component: WebsiteProjectDetail },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "privacy", Component: Privacy },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/portal",
    lazy: async () => ({ Component: (await import("./portal/PortalProviders")).PortalProviders }),
    children: [
      { path: "login", lazy: async () => ({ Component: (await import("./pages/portal/PortalLogin")).PortalLogin }) },
      {
        lazy: async () => ({ Component: (await import("./pages/portal/PortalLayout")).PortalLayout }),
        children: [
          { path: "dashboard", lazy: async () => ({ Component: (await import("./pages/portal/Dashboard")).Dashboard }) },
          { path: "website-projects", ...protectedPortalPage(async () => (await import("./pages/portal/WebsiteContent")).WebsiteContent, ["admin"]) },
          { path: "website-contact", ...protectedPortalPage(async () => (await import("./pages/portal/WebsitePages")).WebsiteContact, ["admin"]) },
          { path: "website-about", ...protectedPortalPage(async () => (await import("./pages/portal/WebsitePages")).WebsiteAbout, ["admin"]) },
          { path: "projects", lazy: async () => ({ Component: (await import("./pages/portal/ProjectsList")).ProjectsList }) },
          { path: "projects/:id", lazy: async () => ({ Component: (await import("./pages/portal/ProjectDetail")).ProjectDetail }) },
          { path: "projects/:id/submit-report", lazy: async () => ({ Component: (await import("./pages/portal/ReportSubmit")).ReportSubmit }) },
          { path: "reports", lazy: async () => ({ Component: (await import("./pages/portal/ReportsList")).ReportsList }) },
          { path: "milestones", ...protectedPortalPage(async () => (await import("./pages/portal/Milestones")).Milestones, ["admin", "project_manager"]) },
          { path: "notifications", ...protectedPortalPage(async () => (await import("./pages/portal/Notifications")).Notifications, ["admin", "project_manager"]) },
          { path: "users", ...protectedPortalPage(async () => (await import("./pages/portal/UsersAdmin")).UsersAdmin, ["admin"]) },
          { path: "not-authorized", lazy: async () => ({ Component: (await import("./pages/portal/NotAuthorized")).NotAuthorized }) },
        ],
      },
    ],
  },
]);
