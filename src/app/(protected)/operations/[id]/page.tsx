import { PageHeader } from "@/components/erp/page-header";
import { WorkflowStepper } from "@/components/erp/workflow-stepper";
import { Timeline } from "@/components/erp/timeline";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import { ProjectFilesTabs } from "@/modules/operations/project-files-tabs";
import { SupervisorAssignmentForm } from "@/modules/operations/supervisor-form";
import { WorkflowStepForm } from "@/modules/operations/workflow-step-form";
import { listActivity } from "@/repositories/activity";
import { listLinkedFiles } from "@/repositories/files";
import { listProjectWorkflow } from "@/repositories/projects";
import { listActiveUsers } from "@/repositories/team";
import { requirePermission } from "@/server/auth";

export default async function OperationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("operations.read");
  const { id } = await params;
  const [steps, activity, files, supervisors] = await Promise.all([listProjectWorkflow(id), listActivity("project", id), listLinkedFiles("project", id), listActiveUsers("Supervisor")]);
  const closingBlockers = steps
    .filter((step) => step.isRequired && step.key !== "job_closed" && step.status !== "completed" && step.status !== "skipped")
    .map((step) => step.name);

  return (
    <main>
      <PageHeader title="Operation Workflow" description="Execution progress is stored as dynamic workflow steps, not hardcoded booleans." />
      <div className="space-y-6 p-4 md:p-6">
        <WorkflowStepper steps={steps} />
        <Card>
          <CardHeader>
            <CardTitle>Supervisor assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <SupervisorAssignmentForm projectId={id} users={supervisors} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Update steps</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {steps.map((step) => <WorkflowStepForm key={step.id} projectId={id} step={step} closingBlockers={step.key === "job_closed" ? closingBlockers : []} />)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Project files</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUploadForm ownerType="project" ownerId={id} label="Measurement, procurement, or execution file" />
            <ProjectFilesTabs files={files} steps={steps} />
          </CardContent>
        </Card>
        <Timeline items={activity} />
      </div>
    </main>
  );
}
