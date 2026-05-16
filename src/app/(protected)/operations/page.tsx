import Link from "next/link";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { TablePagination } from "@/components/erp/table-pagination";
import { StatusBadge } from "@/components/ui/badge";
import { parsePageParams } from "@/lib/pagination";
import { listProjectsPage } from "@/repositories/projects";
import { requirePermission } from "@/server/auth";

export default async function OperationsPage({ searchParams }: { searchParams: Promise<{ page?: string; pageSize?: string }> }) {
  await requirePermission("operations.read");
  const params = await searchParams;
  const paging = parsePageParams(params);
  const projects = await listProjectsPage({ page: paging.page, pageSize: paging.pageSize });

  return (
    <main>
      <PageHeader title="Operations" description="Dynamic execution workflows, progress, assignment, and closure tracking." />
      <div className="p-4 md:p-6">
        <DataTable
          data={projects.items}
          empty="No projects have been created from confirmed orders."
          footer={<TablePagination pathname="/operations" searchParams={params} page={projects.page} pageSize={projects.pageSize} totalPages={projects.totalPages} totalCount={projects.totalCount} />}
          columns={[
            { key: "order", header: "Order", render: (row) => <Link className="font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:text-zinc-300" href={`/operations/${row.id}`}>{row.orderCode}</Link> },
            { key: "client", header: "Client", render: (row) => row.clientName },
            { key: "supervisor", header: "Supervisor", render: (row) => row.supervisorName ?? "Unassigned" },
            { key: "progress", header: "Progress", render: (row) => `${row.completedSteps}/${row.totalSteps}` },
            { key: "service", header: "Service due", render: (row) => row.serviceDueAt ?? "-" },
            { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> }
          ]}
        />
      </div>
    </main>
  );
}
