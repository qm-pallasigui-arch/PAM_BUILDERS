import { Link } from "react-router";
import { PageHeader } from "../../portal/PageHeader";
import { ReportCreateAction } from "../../portal/ReportCreateAction";
import { useAuth } from "../../portal/auth";
import { usePortalData } from "../../portal/data";
import { Badge } from "../../components/ui/badge";
import {
  isMilestoneDelayed,
  formatDate,
  projectProgressSummary,
  projectStatusLabel,
} from "../../portal/utils";

export function Dashboard() {
  const { user, hasRole } = useAuth();
  const { projects, milestones, reports } = usePortalData();
  const ongoing = projects.filter((project) => project.status === "ongoing");
  const overdue = milestones
    .filter(isMilestoneDelayed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const pending = reports.filter(
    (report) => report.approvalStatus === "pending",
  );
  const canManage = hasRole("admin", "project_manager");
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const recent = reports.filter(
    (report) =>
      new Date(report.reportDate) >= weekAgo &&
      new Date(report.reportDate) <= now,
  );
  return (
    <div className="space-y-6">
      <PageHeader
        section="Dashboard"
        title={`Welcome back, ${user?.name.split(" ")[0] ?? "team"}`}
        description="Review what needs attention, then get back to the work."
        actions={<ReportCreateAction compact />}
      />
      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          to="/portal/projects"
          className="portal-interactive rounded-lg border bg-white p-5"
        >
          <p className="text-sm text-gray-600">Ongoing projects</p>
          <p className="text-3xl font-semibold mt-2">{ongoing.length}</p>
          <p className="mt-3 text-sm underline underline-offset-4">
            View projects
          </p>
        </Link>
        <Link
          to={
            canManage ? "/portal/milestones?status=overdue" : "#needs-attention"
          }
          className="portal-interactive rounded-lg border bg-white p-5"
        >
          <p className="text-sm text-gray-600">Overdue milestones</p>
          <p
            className={`text-3xl font-semibold mt-2 ${overdue.length ? "text-red-700" : ""}`}
          >
            {overdue.length}
          </p>
          <p className="mt-3 text-sm underline underline-offset-4">
            Review overdue work
          </p>
        </Link>
        <Link
          to={
            hasRole("admin")
              ? "/portal/reports?approval=pending"
              : "/portal/reports"
          }
          className="portal-interactive rounded-lg border bg-white p-5"
        >
          <p className="text-sm text-gray-600">
            {hasRole("admin")
              ? "Reports awaiting approval"
              : "Reports in the last 7 days"}
          </p>
          <p className="text-3xl font-semibold mt-2">
            {hasRole("admin") ? pending.length : recent.length}
          </p>
          <p className="mt-3 text-sm underline underline-offset-4">
            Review reports
          </p>
        </Link>
      </div>
      <section
        id="needs-attention"
        className="rounded-lg border bg-white p-5 sm:p-6 scroll-mt-20"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-semibold">Needs attention</h2>
          {canManage && overdue.length > 0 && (
            <Link
              className="text-sm underline underline-offset-4"
              to="/portal/milestones?status=overdue"
            >
              View all overdue milestones
            </Link>
          )}
        </div>
        {!overdue.length && (
          <p className="text-gray-600">
            No overdue milestones. Review your projects for upcoming work.
          </p>
        )}
        <div className="divide-y">
          {overdue.slice(0, 5).map((milestone) => (
            <div
              key={milestone.id}
              className="flex flex-wrap items-center justify-between gap-4 py-4"
            >
              <div>
                <p className="font-semibold">{milestone.title}</p>
                <p className="text-sm text-gray-600">
                  {
                    projects.find(
                      (project) => project.id === milestone.projectId,
                    )?.name
                  }
                </p>
                <p className="text-sm text-red-700 mt-1">
                  Overdue · due {formatDate(milestone.dueDate)}
                </p>
              </div>
              <Link
                className="portal-interactive rounded border px-4 py-2 font-medium"
                to={
                  canManage
                    ? `/portal/milestones?status=overdue&project=${milestone.projectId}#milestone-${milestone.id}`
                    : `/portal/projects/${milestone.projectId}#milestones`
                }
              >
                {canManage ? "Review milestone" : "View project"}
              </Link>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-lg border bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold mb-4">Project overview</h2>
        {!projects.length && (
          <p className="text-gray-600">No projects are available yet.</p>
        )}
        <div className="divide-y">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/portal/projects/${project.id}`}
              className="portal-interactive flex flex-wrap items-center justify-between gap-4 py-4 px-2 rounded"
            >
              <div>
                <h3 className="font-semibold">{project.name}</h3>
                <p className="text-sm text-gray-600">{project.location}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-gray-600">
                  {projectProgressSummary(project, reports)}
                </span>
                <Badge
                  variant={
                    project.status === "ongoing"
                      ? "ongoing"
                      : project.status === "completed"
                        ? "completed"
                        : "outline"
                  }
                >
                  {projectStatusLabel(project.status)}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
