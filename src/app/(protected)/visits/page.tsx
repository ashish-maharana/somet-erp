import Link from "next/link";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SiteVisitForm } from "@/modules/visits/visit-form";
import { listProjects } from "@/repositories/projects";
import { listSiteVisits } from "@/repositories/visits";
import { requirePermission } from "@/server/auth";

export default async function VisitsPage() {
  await requirePermission("visits.read");
  const [visits, projects] = await Promise.all([listSiteVisits(), listProjects({ status: "active" })]);

  return (
    <main>
      <PageHeader title="Site Visits" description="Plan and log supervisor visits with activities, notes, and project linkage." />
      <div className="space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Log visit</CardTitle>
          </CardHeader>
          <CardContent>
            <SiteVisitForm projectOptions={projects.map((project) => ({ id: project.id, label: `${project.orderCode} - ${project.clientName}` }))} />
          </CardContent>
        </Card>
        <DataTable
          data={visits}
          empty="No site visits logged."
          columns={[
            { key: "project", header: "Project", render: (row) => <Link className="font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:text-zinc-300" href={`/visits/${row.id}`}>{row.orderCode} - {row.clientName}</Link> },
            { key: "date", header: "Date", render: (row) => `${row.visitDate}${row.visitTime ? ` ${row.visitTime}` : ""}` },
            { key: "type", header: "Type", render: (row) => <StatusBadge value={row.visitType} /> },
            { key: "supervisor", header: "Supervisor", render: (row) => row.supervisorName ?? "Unassigned" },
            { key: "activities", header: "Activities", render: (row) => row.activities.join(", ") || "-" }
          ]}
        />
      </div>
    </main>
  );
}
