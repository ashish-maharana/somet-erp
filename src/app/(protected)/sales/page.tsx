import Link from "next/link";
import { KanbanBoard } from "@/components/erp/kanban-board";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { TablePagination } from "@/components/erp/table-pagination";
import { StatusBadge } from "@/components/ui/badge";
import { parsePageParams } from "@/lib/pagination";
import { CreateInquiryModal } from "@/modules/sales/create-inquiry-modal";
import { InquiryRowActions } from "@/modules/sales/order-actions";
import { SalesFilters } from "@/modules/sales/sales-filters";
import { listInquiries, listInquiriesPage } from "@/repositories/inquiries";
import { requirePermission } from "@/server/auth";
import type { InquiryStage } from "@/types/erp";

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ q?: string; stage?: string; page?: string; pageSize?: string }> }) {
  await requirePermission("sales.read");
  const filters = await searchParams;
  const paging = parsePageParams(filters);
  const [kanbanInquiries, paged] = await Promise.all([
    listInquiries({ search: filters.q, stage: filters.stage as InquiryStage | undefined }),
    listInquiriesPage({ page: paging.page, pageSize: paging.pageSize, search: filters.q, stage: filters.stage as InquiryStage | undefined })
  ]);

  return (
    <main>
      <PageHeader title="Sales" description="Track inquiries, quotation movement, follow-ups, and confirmed orders." actions={<CreateInquiryModal />} />
      <div className="space-y-6 p-4 md:p-6">
        <SalesFilters searchParams={filters} />
        <KanbanBoard inquiries={kanbanInquiries} />
        <DataTable
          data={paged.items}
          empty="No inquiries yet."
          footer={<TablePagination pathname="/sales" searchParams={filters} page={paged.page} pageSize={paged.pageSize} totalPages={paged.totalPages} totalCount={paged.totalCount} />}
          columns={[
            { key: "client", header: "Client", render: (row) => <Link className="font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:text-zinc-300" href={`/sales/${row.id}`}>{row.clientName}</Link> },
            { key: "phone", header: "Phone", render: (row) => row.phone ?? "-" },
            { key: "interest", header: "Interest", render: (row) => row.productInterest ?? "-" },
            { key: "commitment", header: "Commitment", render: (row) => row.commitmentDate ?? "-" },
            { key: "stage", header: "Stage", render: (row) => <StatusBadge value={row.stage} /> },
            { key: "actions", header: "Actions", render: (row) => <InquiryRowActions inquiry={row} /> }
          ]}
        />
      </div>
    </main>
  );
}
