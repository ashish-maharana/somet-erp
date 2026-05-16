import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { TablePagination } from "@/components/erp/table-pagination";
import { StatusBadge } from "@/components/ui/badge";
import { parsePageParams } from "@/lib/pagination";
import { RestoreInquiryAction, RestoreProjectAction } from "@/modules/archive/restore-actions";
import { listInquiriesPage } from "@/repositories/inquiries";
import { listProjectsPage } from "@/repositories/projects";
import { requirePermission } from "@/server/auth";

export default async function ArchivePage({ searchParams }: { searchParams: Promise<{ lostPage?: string; lostPageSize?: string; projectPage?: string; projectPageSize?: string }> }) {
  await requirePermission("archive.read");
  const params = await searchParams;
  const lostPaging = parsePageParams({ page: params.lostPage, pageSize: params.lostPageSize });
  const projectPaging = parsePageParams({ page: params.projectPage, pageSize: params.projectPageSize });
  const [lost, archivedProjects] = await Promise.all([
    listInquiriesPage({ page: lostPaging.page, pageSize: lostPaging.pageSize, stage: "lost" }),
    listProjectsPage({ page: projectPaging.page, pageSize: projectPaging.pageSize, status: "archived" })
  ]);

  return (
    <main>
      <PageHeader title="Archive" description="Historical jobs, lost inquiries, closed records, and restore-ready operational history." />
      <div className="grid gap-6 p-4 xl:grid-cols-2 xl:p-6">
        <DataTable
          data={lost.items}
          empty="No lost inquiries."
          footer={<TablePagination pathname="/archive" searchParams={params} pageParam="lostPage" pageSizeParam="lostPageSize" page={lost.page} pageSize={lost.pageSize} totalPages={lost.totalPages} totalCount={lost.totalCount} />}
          columns={[
            { key: "client", header: "Lost inquiry", render: (row) => row.clientName },
            { key: "interest", header: "Interest", render: (row) => row.productInterest ?? "-" },
            { key: "stage", header: "Stage", render: (row) => <StatusBadge value={row.stage} /> },
            { key: "restore", header: "Restore", render: (row) => <RestoreInquiryAction inquiryId={row.id} /> }
          ]}
        />
        <DataTable
          data={archivedProjects.items}
          empty="No archived projects."
          footer={<TablePagination pathname="/archive" searchParams={params} pageParam="projectPage" pageSizeParam="projectPageSize" page={archivedProjects.page} pageSize={archivedProjects.pageSize} totalPages={archivedProjects.totalPages} totalCount={archivedProjects.totalCount} />}
          columns={[
            { key: "order", header: "Order", render: (row) => row.orderCode },
            { key: "client", header: "Client", render: (row) => row.clientName },
            { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> },
            { key: "restore", header: "Restore", render: (row) => <RestoreProjectAction projectId={row.id} /> }
          ]}
        />
      </div>
    </main>
  );
}
