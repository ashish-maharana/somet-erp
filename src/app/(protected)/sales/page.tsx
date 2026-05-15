import Link from "next/link";
import { KanbanBoard } from "@/components/erp/kanban-board";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InquiryForm } from "@/modules/sales/inquiry-form";
import { InquiryRowActions } from "@/modules/sales/order-actions";
import { SalesFilters } from "@/modules/sales/sales-filters";
import { listInquiries } from "@/repositories/inquiries";
import { requirePermission } from "@/server/auth";
import type { InquiryStage } from "@/types/erp";

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ q?: string; stage?: string }> }) {
  await requirePermission("sales.read");
  const filters = await searchParams;
  const inquiries = await listInquiries({ search: filters.q, stage: filters.stage as InquiryStage | undefined });

  return (
    <main>
      <PageHeader title="Sales" description="Track inquiries, quotation movement, follow-ups, and confirmed orders." />
      <div className="space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Create inquiry</CardTitle>
          </CardHeader>
          <CardContent>
            <InquiryForm />
          </CardContent>
        </Card>
        <SalesFilters searchParams={filters} />
        <KanbanBoard inquiries={inquiries} />
        <DataTable
          data={inquiries}
          empty="No inquiries yet."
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
