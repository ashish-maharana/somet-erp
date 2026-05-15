import { writeActivity } from "@/repositories/activity";
import { assertProjectCanClose, closeProject, updateWorkflowStep } from "@/repositories/projects";
import type { WorkflowStepStatus } from "@/types/erp";

export async function changeWorkflowStep(input: {
  projectId: string;
  projectStepId: string;
  status: WorkflowStepStatus;
  notes?: string;
  userId: string;
  isClosingStep?: boolean;
}) {
  await updateWorkflowStep(input);
  await writeActivity({
    entityType: "project",
    entityId: input.projectId,
    action: "workflow_step_changed",
    description: `Workflow step changed to ${input.status}.`,
    userId: input.userId,
    afterData: { projectStepId: input.projectStepId, status: input.status }
  });

  if (input.isClosingStep && input.status === "completed") {
    await assertProjectCanClose(input.projectId);
    await closeProject(input.projectId, input.userId);
    await writeActivity({
      entityType: "project",
      entityId: input.projectId,
      action: "job_closed",
      description: "Job closed, archived, and service lifecycle activated.",
      userId: input.userId
    });
  }
}
