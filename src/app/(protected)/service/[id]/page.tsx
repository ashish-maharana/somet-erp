import { Suspense } from "react";
import { PageHeader } from "@/components/erp/page-header";
import { Timeline } from "@/components/erp/timeline";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileList } from "@/modules/files/file-list";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import { ServiceAssignmentForm } from "@/modules/service/assignment-form";
import { ServiceStatusActions } from "@/modules/service/status-actions";
import { ServiceVisitForm } from "@/modules/service/service-visit-form";
import { ServiceVisitList } from "@/modules/service/service-visit-list";
import { listActivity } from "@/repositories/activity";
import { listLinkedFiles } from "@/repositories/files";
import { getServiceRequest, listServiceVisits } from "@/repositories/service";
import { listActiveUsers } from "@/repositories/team";
import { requirePermission } from "@/server/auth";

export default async function ServiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("service.read");
  const { id } = await params;
  const [request, serviceUsers] = await Promise.all([getServiceRequest(id), listActiveUsers("Service Team")]);

  return (
    <main>
      <PageHeader title={request.clientName} description="Service status, scheduling, files, and resolution history." />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Service request</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <StatusBadge value={request.urgency} />
                <StatusBadge value={request.status} />
              </div>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{request.issueDescription}</p>
              <ServiceAssignmentForm serviceRequestId={id} users={serviceUsers} />
              <ServiceStatusActions serviceRequestId={id} currentStatus={request.status} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Service visits</CardTitle>
            </CardHeader>
            <Suspense fallback={<CardContent className="p-4 text-sm text-zinc-500 dark:text-zinc-400">Loading service visits...</CardContent>}>
              <ServiceVisitsSection id={id} serviceUsers={serviceUsers} />
            </Suspense>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Service files</CardTitle>
            </CardHeader>
            <Suspense fallback={<CardContent className="p-4 text-sm text-zinc-500 dark:text-zinc-400">Loading files...</CardContent>}>
              <ServiceFilesSection id={id} />
            </Suspense>
          </Card>
        </div>
        <Suspense fallback={<Timeline items={[]} />}>
          <ServiceActivitySection id={id} />
        </Suspense>
      </div>
    </main>
  );
}

async function ServiceVisitsSection({ id, serviceUsers }: { id: string; serviceUsers: Awaited<ReturnType<typeof listActiveUsers>> }) {
  const visits = await listServiceVisits(id);
  return (
    <CardContent className="space-y-4">
      <ServiceVisitForm serviceRequestId={id} users={serviceUsers} />
      <ServiceVisitList serviceRequestId={id} visits={visits} />
    </CardContent>
  );
}

async function ServiceFilesSection({ id }: { id: string }) {
  const files = await listLinkedFiles("service_request", id);
  return (
    <CardContent className="space-y-4">
      <FileUploadForm ownerType="service_request" ownerId={id} label="Complaint photo or service document" />
      <FileList files={files} />
    </CardContent>
  );
}

async function ServiceActivitySection({ id }: { id: string }) {
  const activity = await listActivity("service_request", id);
  return <Timeline items={activity} />;
}
