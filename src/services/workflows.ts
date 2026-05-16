import { writeActivity } from "@/repositories/activity";
import { assertProjectCanClose, closeProject, getProjectWorkflowStep, updateWorkflowStep } from "@/repositories/projects";
import type { WorkflowStepStatus } from "@/types/erp";

const workflowTransitions: Record<WorkflowStepStatus, WorkflowStepStatus[]> = {
  pending: ["in_progress", "blocked", "skipped", "completed"],
  in_progress: ["blocked", "skipped", "completed"],
  blocked: ["in_progress", "skipped", "completed"],
  skipped: ["in_progress", "blocked", "completed"],
  completed: []
};

export function canTransitionWorkflowStep(current: WorkflowStepStatus, next: WorkflowStepStatus) {
  return current === next || workflowTransitions[current].includes(next);
}

export async function changeWorkflowStep(input: {
  projectId: string;
  projectStepId: string;
  status: WorkflowStepStatus;
  notes?: string;
  userId: string;
  isClosingStep?: boolean;
}) {
  const current = await getProjectWorkflowStep(input.projectStepId);
  if (current.project_id !== input.projectId) {
    throw new Error("Workflow step does not belong to the selected project.");
  }
  const statusChanged = current.status !== input.status;
  if (statusChanged && !canTransitionWorkflowStep(current.status, input.status)) {
    throw new Error(`Invalid workflow transition from ${current.status} to ${input.status}.`);
  }

  await updateWorkflowStep(input);
  if (statusChanged) {
    await writeActivity({
      entityType: "project",
      entityId: input.projectId,
      action: "workflow_step_changed",
      description: `Workflow step changed to ${input.status}.`,
      userId: input.userId,
      afterData: { projectStepId: input.projectStepId, status: input.status }
    });
  }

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
