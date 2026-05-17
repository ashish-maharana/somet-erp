import { Suspense } from "react";
import { PageHeader } from "@/components/erp/page-header";
import { Timeline } from "@/components/erp/timeline";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileList } from "@/modules/files/file-list";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import { VisitEditForm } from "@/modules/visits/visit-edit-form";
import { listActivity } from "@/repositories/activity";
import { listLinkedFiles } from "@/repositories/files";
import { getSiteVisit } from "@/repositories/visits";
import { requirePermission } from "@/server/auth";

export default async function VisitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("visits.read");
  const { id } = await params;
  const visit = await getSiteVisit(id);

  return (
    <main>
      <PageHeader title={`${visit.orderCode} site visit`} description={`${visit.clientName} - ${visit.visitDate}`} />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Visit details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
              <StatusBadge value={visit.visitType} />
              <p><span className="font-medium text-zinc-950 dark:text-zinc-100">Supervisor:</span> {visit.supervisorName ?? "Unassigned"}</p>
              <p><span className="font-medium text-zinc-950 dark:text-zinc-100">Activities:</span> {visit.activities.join(", ") || "-"}</p>
              {visit.notes ? <p className="text-zinc-600 dark:text-zinc-400">{visit.notes}</p> : null}
              <VisitEditForm visit={visit} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Visit photos and files</CardTitle>
            </CardHeader>
            <Suspense fallback={<CardContent className="p-4 text-sm text-zinc-500 dark:text-zinc-400">Loading files...</CardContent>}>
              <VisitFilesSection id={id} />
            </Suspense>
          </Card>
        </div>
        <Suspense fallback={<Timeline items={[]} />}>
          <VisitActivitySection id={id} />
        </Suspense>
      </div>
    </main>
  );
}

async function VisitFilesSection({ id }: { id: string }) {
  const files = await listLinkedFiles("site_visit", id);
  return (
    <CardContent className="space-y-4">
      <FileUploadForm ownerType="site_visit" ownerId={id} label="Site photo or visit document" />
      <FileList files={files} />
    </CardContent>
  );
}

async function VisitActivitySection({ id }: { id: string }) {
  const activity = await listActivity("site_visit", id);
  return <Timeline items={activity} />;
}
