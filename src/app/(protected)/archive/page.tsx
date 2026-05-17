import { Suspense } from "react";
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
  const lost = await listInquiriesPage({ page: lostPaging.page, pageSize: lostPaging.pageSize, stage: "lost" });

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
        <Suspense fallback={<div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">Loading archived projects...</div>}>
          <ArchivedProjectsTable params={params} projectPaging={projectPaging} />
        </Suspense>
      </div>
    </main>
  );
}

async function ArchivedProjectsTable({
  params,
  projectPaging
}: {
  params: { lostPage?: string; lostPageSize?: string; projectPage?: string; projectPageSize?: string };
  projectPaging: { page: number; pageSize: number };
}) {
  const archivedProjects = await listProjectsPage({ page: projectPaging.page, pageSize: projectPaging.pageSize, status: "archived" });
  return (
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
  );
}
