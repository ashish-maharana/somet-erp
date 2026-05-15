import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { listInquiries } from "@/repositories/inquiries";
import { listProjects } from "@/repositories/projects";
import { requirePermission } from "@/server/auth";

export default async function ArchivePage() {
  await requirePermission("archive.read");
  const [lost, archivedProjects] = await Promise.all([listInquiries({ stage: "lost" }), listProjects({ status: "archived" })]);

  async function restoreInquiry(formData: FormData) {
    "use server";
    await restoreInquiryAction(formData);
  }

  async function restoreProjectRecord(formData: FormData) {
    "use server";
    await restoreProjectAction(formData);
  }

  return (
    <main>
      <PageHeader title="Archive" description="Historical jobs, lost inquiries, closed records, and restore-ready operational history." />
      <div className="grid gap-6 p-4 xl:grid-cols-2 xl:p-6">
        <DataTable
          data={lost}
          empty="No lost inquiries."
          columns={[
            { key: "client", header: "Lost inquiry", render: (row) => row.clientName },
            { key: "interest", header: "Interest", render: (row) => row.productInterest ?? "-" },
            { key: "stage", header: "Stage", render: (row) => <StatusBadge value={row.stage} /> },
            { key: "restore", header: "Restore", render: (row) => <form action={restoreInquiry}><input type="hidden" name="inquiryId" value={row.id} /><Button variant="secondary">Restore</Button></form> }
          ]}
        />
        <DataTable
          data={archivedProjects}
          empty="No archived projects."
          columns={[
            { key: "order", header: "Order", render: (row) => row.orderCode },
            { key: "client", header: "Client", render: (row) => row.clientName },
            { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> },
            { key: "restore", header: "Restore", render: (row) => <form action={restoreProjectRecord}><input type="hidden" name="projectId" value={row.id} /><Button variant="secondary">Restore</Button></form> }
          ]}
        />
      </div>
    </main>
  );
}
import { restoreInquiryAction, restoreProjectAction } from "@/app/actions/archive";
