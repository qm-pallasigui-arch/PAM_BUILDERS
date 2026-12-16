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

// Internal portal — Construction Project Tracking and Progress Monitoring System.
// See .github/agents/portal-backend-build.agent.md for what still needs a real backend.
import { PortalLogin } from "./pages/portal/PortalLogin";
import { PortalLayout } from "./pages/portal/PortalLayout";
import { Dashboard } from "./pages/portal/Dashboard";
import { ProjectsList } from "./pages/portal/ProjectsList";
import { ProjectDetail } from "./pages/portal/ProjectDetail";
import { ReportSubmit } from "./pages/portal/ReportSubmit";
import { ReportsList } from "./pages/portal/ReportsList";
import { Milestones } from "./pages/portal/Milestones";
import { Notifications } from "./pages/portal/Notifications";
import { UsersAdmin } from "./pages/portal/UsersAdmin";
import { NotAuthorized } from "./pages/portal/NotAuthorized";
import { RoleRoute } from "./pages/portal/RoleRoute";

import { WebsiteContent } from "./pages/portal/WebsiteContent";
import { WebsiteAbout,WebsiteContact } from "./pages/portal/WebsitePages";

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
      // Catch-all 404 route — must be last
      { path: "*", Component: NotFound },
    ],
  },
  // Internal portal — separate layout (no public Header/Footer), gated by login.
  { path: "/portal/login", Component: PortalLogin },
  {
    path: "/portal",
    Component: PortalLayout,
    children: [
      { path: "dashboard", Component: Dashboard },
      { path: "website-projects", element: <RoleRoute roles={["admin"]}><WebsiteContent /></RoleRoute> },
      { path: "website-contact", element: <RoleRoute roles={["admin"]}><WebsiteContact /></RoleRoute> },
      { path: "website-about", element: <RoleRoute roles={["admin"]}><WebsiteAbout /></RoleRoute> },
      { path: "projects", Component: ProjectsList },
      { path: "projects/:id", Component: ProjectDetail },
      { path: "projects/:id/submit-report", Component: ReportSubmit },
      { path: "reports", Component: ReportsList },
      {
        path: "milestones",
        element: (
          <RoleRoute roles={["admin", "project_manager"]}>
            <Milestones />
          </RoleRoute>
        ),
      },
      {
        path: "notifications",
        element: (
          <RoleRoute roles={["admin", "project_manager"]}>
            <Notifications />
          </RoleRoute>
        ),
      },
      {
        path: "users",
        element: (
          <RoleRoute roles={["admin"]}>
            <UsersAdmin />
          </RoleRoute>
        ),
      },
      { path: "not-authorized", Component: NotAuthorized },
    ],
  },
]);
