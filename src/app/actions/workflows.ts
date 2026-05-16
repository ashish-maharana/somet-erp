"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { assignProjectSupervisor } from "@/repositories/projects";
import { writeActivity } from "@/repositories/activity";
import { createNotification } from "@/repositories/notifications";
import { changeWorkflowStep } from "@/services/workflows";
import { assignSupervisorSchema, workflowStepSchema } from "@/validations/workflows";

export async function updateWorkflowStepAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("operations.write");
    const parsed = workflowStepSchema.parse(Object.fromEntries(formData));
    await changeWorkflowStep({ ...parsed, userId: user.id });
    revalidatePath("/operations");
    revalidatePath(`/operations/${parsed.projectId}`);
    revalidatePath("/dashboard");
    return { ok: true, message: "Workflow updated." };
  } catch (error) {
    return actionError(error);
  }
}

export async function assignSupervisorAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("operations.write");
    const parsed = assignSupervisorSchema.parse(Object.fromEntries(formData));
    await assignProjectSupervisor({ ...parsed, assignedBy: user.id });
    await writeActivity({
      entityType: "project",
      entityId: parsed.projectId,
      action: "supervisor_assigned",
      description: "Supervisor assigned to project.",
      userId: user.id,
      afterData: { supervisorId: parsed.supervisorId }
    });
    await createNotification({
      recipientId: parsed.supervisorId,
      type: "supervisor_assigned",
      title: "Project assigned",
      body: "You have been assigned as supervisor.",
      linkHref: `/operations/${parsed.projectId}`
    });
    revalidatePath("/operations");
    revalidatePath(`/operations/${parsed.projectId}`);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateWorkflowStepSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await updateWorkflowStepAction(formData));
}

export async function assignSupervisorSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await assignSupervisorAction(formData));
}
