import Link from "next/link";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { TablePagination } from "@/components/erp/table-pagination";
import { StatusBadge } from "@/components/ui/badge";
import { parsePageParams } from "@/lib/pagination";
import { CreateServiceRequestModal } from "@/modules/service/create-service-request-modal";
import { listProjects } from "@/repositories/projects";
import { listClientOptions, listServiceRequestsPage } from "@/repositories/service";
import { requirePermission } from "@/server/auth";

export default async function ServicePage({ searchParams }: { searchParams: Promise<{ page?: string; pageSize?: string }> }) {
  await requirePermission("service.read");
  const params = await searchParams;
  const paging = parsePageParams(params);
  const [requests, projects, clients] = await Promise.all([listServiceRequestsPage({ page: paging.page, pageSize: paging.pageSize }), listProjects({ status: "active" }), listClientOptions()]);

  return (
    <main>
      <PageHeader
        title="Service"
        description="After-sales requests, urgency, scheduling, status, and service history."
        actions={
          <CreateServiceRequestModal
            projectOptions={projects.map((project) => ({ id: project.id, label: `${project.orderCode} - ${project.clientName}` }))}
            clientOptions={clients}
          />
        }
      />
      <div className="space-y-6 p-4 md:p-6">
        <DataTable
          data={requests.items}
          empty="No service requests."
          footer={<TablePagination pathname="/service" searchParams={params} page={requests.page} pageSize={requests.pageSize} totalPages={requests.totalPages} totalCount={requests.totalCount} />}
          columns={[
            { key: "client", header: "Client", render: (row) => <Link className="font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:text-zinc-300" href={`/service/${row.id}`}>{row.clientName}</Link> },
            { key: "issue", header: "Issue", render: (row) => row.issueDescription },
            { key: "urgency", header: "Urgency", render: (row) => <StatusBadge value={row.urgency} /> },
            { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> },
            { key: "scheduled", header: "Scheduled", render: (row) => row.scheduledAt ?? "-" }
          ]}
        />
      </div>
    </main>
  );
}
