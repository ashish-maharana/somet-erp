import Link from "next/link";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceRequestForm } from "@/modules/service/service-form";
import { listServiceRequests } from "@/repositories/service";
import { requirePermission } from "@/server/auth";

export default async function ServicePage() {
  await requirePermission("service.read");
  const requests = await listServiceRequests();

  return (
    <main>
      <PageHeader title="Service" description="After-sales requests, urgency, scheduling, status, and service history." />
      <div className="space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Create service request</CardTitle>
          </CardHeader>
          <CardContent>
            <ServiceRequestForm />
          </CardContent>
        </Card>
        <DataTable
          data={requests}
          empty="No service requests."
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
