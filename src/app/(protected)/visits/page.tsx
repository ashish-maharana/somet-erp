import { Suspense } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { TablePagination } from "@/components/erp/table-pagination";
import { StatusBadge } from "@/components/ui/badge";
import { parsePageParams } from "@/lib/pagination";
import { CreateVisitModal } from "@/modules/visits/create-visit-modal";
import { listProjects } from "@/repositories/projects";
import { listSiteVisitsPage } from "@/repositories/visits";
import { requirePermission } from "@/server/auth";

export default async function VisitsPage({ searchParams }: { searchParams: Promise<{ page?: string; pageSize?: string }> }) {
  await requirePermission("visits.read");
  const params = await searchParams;
  const paging = parsePageParams(params);
  const visits = await listSiteVisitsPage({ page: paging.page, pageSize: paging.pageSize });

  return (
    <main>
      <PageHeader
        title="Site Visits"
        description="Plan and log supervisor visits with activities, notes, and project linkage."
        actions={<Suspense fallback={null}><VisitsHeaderActions /></Suspense>}
      />
      <div className="space-y-6 p-4 md:p-6">
        <DataTable
          data={visits.items}
          empty="No site visits logged."
          footer={<TablePagination pathname="/visits" searchParams={params} page={visits.page} pageSize={visits.pageSize} totalPages={visits.totalPages} totalCount={visits.totalCount} />}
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

async function VisitsHeaderActions() {
  const projects = await listProjects({ status: "active" });
  return <CreateVisitModal projectOptions={projects.map((project) => ({ id: project.id, label: `${project.orderCode} - ${project.clientName}` }))} />;
}
