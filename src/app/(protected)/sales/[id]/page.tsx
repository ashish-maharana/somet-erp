import { Suspense } from "react";
import { PageHeader } from "@/components/erp/page-header";
import { WorkspaceTabs } from "@/components/erp/tabs";
import { Timeline } from "@/components/erp/timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileList } from "@/modules/files/file-list";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import { FollowupList } from "@/modules/sales/followup-list";
import { FollowupForm } from "@/modules/sales/followup-form";
import { InquiryEditForm } from "@/modules/sales/inquiry-edit-form";
import { InquiryLifecycleActions } from "@/modules/sales/lifecycle-actions";
import { QuotationForm } from "@/modules/sales/quotation-form";
import { QuotationList } from "@/modules/sales/quotation-list";
import { listActivity } from "@/repositories/activity";
import { listLinkedFiles } from "@/repositories/files";
import { getInquiryDetail, listFollowups } from "@/repositories/inquiries";
import { listQuotations } from "@/repositories/quotations";
import { requirePermission } from "@/server/auth";

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("sales.read");
  const { id } = await params;
  const inquiry = await getInquiryDetail(id);

  return (
    <main>
      <PageHeader title={inquiry.clientName} description="Inquiry detail, follow-ups, quotation status, file attachments, and timeline." />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <div>
          <WorkspaceTabs
            sections={[
              {
                id: "overview",
                label: "Overview",
                content: (
                  <Card>
                    <CardHeader>
                      <CardTitle>Inquiry lifecycle</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <InquiryLifecycleActions inquiry={inquiry} />
                      <InquiryEditForm inquiry={inquiry} />
                    </CardContent>
                  </Card>
                )
              },
              {
                id: "quotations",
                label: "Quotations",
                content: (
                  <Card>
                    <CardHeader>
                      <CardTitle>Quotations</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <QuotationForm inquiryId={id} />
                      <Suspense fallback={<p className="text-sm text-zinc-500 dark:text-zinc-400">Loading quotations...</p>}>
                        <QuotationSection inquiryId={id} />
                      </Suspense>
                    </CardContent>
                  </Card>
                )
              },
              {
                id: "files",
                label: "Files",
                content: (
                  <Card>
                    <CardHeader>
                      <CardTitle>Files</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FileUploadForm ownerType="inquiry" ownerId={id} label="Drawing, quotation, PDF, or image" />
                      <Suspense fallback={<p className="text-sm text-zinc-500 dark:text-zinc-400">Loading files...</p>}>
                        <FilesSection inquiryId={id} />
                      </Suspense>
                    </CardContent>
                  </Card>
                )
              }
            ]}
          />
        </div>
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Follow-ups</CardTitle>
            </CardHeader>
            <Suspense fallback={<CardContent className="p-4 text-sm text-zinc-500 dark:text-zinc-400">Loading follow-ups...</CardContent>}>
              <FollowupsSection inquiryId={id} />
            </Suspense>
          </Card>
          <Suspense fallback={<Timeline items={[]} />}>
            <ActivitySection inquiryId={id} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function QuotationSection({ inquiryId }: { inquiryId: string }) {
  const quotations = await listQuotations(inquiryId);
  return <QuotationList quotations={quotations} />;
}

async function FilesSection({ inquiryId }: { inquiryId: string }) {
  const files = await listLinkedFiles("inquiry", inquiryId);
  return <FileList files={files} />;
}

async function FollowupsSection({ inquiryId }: { inquiryId: string }) {
  const followups = await listFollowups(inquiryId);
  return (
    <CardContent className="space-y-4">
      <FollowupForm inquiryId={inquiryId} />
      <FollowupList inquiryId={inquiryId} followups={followups} />
    </CardContent>
  );
}

async function ActivitySection({ inquiryId }: { inquiryId: string }) {
  const activity = await listActivity("inquiry", inquiryId);
  return <Timeline items={activity} />;
}
