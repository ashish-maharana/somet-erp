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
  const [request, activity, files, visits, serviceUsers] = await Promise.all([
    getServiceRequest(id),
    listActivity("service_request", id),
    listLinkedFiles("service_request", id),
    listServiceVisits(id),
    listActiveUsers("Service Team")
  ]);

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
            <CardContent className="space-y-4">
              <ServiceVisitForm serviceRequestId={id} users={serviceUsers} />
              <ServiceVisitList serviceRequestId={id} visits={visits} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Service files</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUploadForm ownerType="service_request" ownerId={id} label="Complaint photo or service document" />
              <FileList files={files} />
            </CardContent>
          </Card>
        </div>
        <Timeline items={activity} />
      </div>
    </main>
  );
}
