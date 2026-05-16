"use client";

import { useState } from "react";
import { updateWorkflowStepSubmit } from "@/app/actions/workflows";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import { isUuid } from "@/lib/uuid";
import type { WorkflowStepItem } from "@/types/erp";

const workflowTransitions: Record<WorkflowStepItem["status"], WorkflowStepItem["status"][]> = {
  pending: ["in_progress", "blocked", "skipped", "completed"],
  in_progress: ["blocked", "skipped", "completed"],
  blocked: ["in_progress", "skipped", "completed"],
  skipped: ["in_progress", "blocked", "completed"],
  completed: []
};

export function WorkflowStepForm({ projectId, step, closingBlockers = [] }: { projectId: string; step: WorkflowStepItem; closingBlockers?: string[] }) {
  const [status, setStatus] = useState(step.status);
  if (!isUuid(projectId) || !isUuid(step.id)) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">Workflow actions unavailable: invalid project or step ID</p>;
  }
  const isClosingStep = step.key === "job_closed";
  const canClose = closingBlockers.length === 0;
  const validStatuses = [step.status, ...workflowTransitions[step.status]];
  const canSelectCompleted = validStatuses.includes("completed") && (!isClosingStep || canClose || step.status === "completed");
  const safeStatus = status === "completed" && !canSelectCompleted ? step.status : status;

  return (
    <div className="rounded-xl border border-zinc-200/80 bg-white/70 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
      <form action={updateWorkflowStepSubmit}>
        <input type="hidden" name="projectId" value={projectId} />
        <input type="hidden" name="projectStepId" value={step.id} />
        <input type="hidden" name="isClosingStep" value={String(isClosingStep)} />
        <p className="mb-2 text-sm font-semibold text-zinc-950 dark:text-zinc-100">{step.name}</p>
        <div className="grid gap-2">
          <Select name="status" value={safeStatus} onChange={(event) => setStatus(event.target.value as typeof status)}>
            {validStatuses.includes("pending") ? <option value="pending">Pending</option> : null}
            {validStatuses.includes("in_progress") ? <option value="in_progress">In Progress</option> : null}
            {canSelectCompleted ? <option value="completed">Completed</option> : null}
            {validStatuses.includes("blocked") ? <option value="blocked">Blocked</option> : null}
            {validStatuses.includes("skipped") ? <option value="skipped">Skipped</option> : null}
          </Select>
          {isClosingStep && !canClose ? (
            <p className="text-xs text-amber-700 dark:text-amber-400">
              Complete or skip required steps first: {closingBlockers.join(", ")}
            </p>
          ) : null}
          <Input name="dueDate" type="date" defaultValue={step.dueDate ?? ""} />
          <Textarea name="notes" defaultValue={step.notes ?? ""} placeholder="Step notes" />
          {status === "blocked" ? <Input name="blockedReason" defaultValue={step.blockedReason ?? ""} placeholder="Blocked reason" /> : null}
          <FormSubmitButton className="mt-1" variant="secondary" idleLabel="Update Step" pendingLabel="Updating..." />
        </div>
      </form>
      <div className="mt-3">
        <FileUploadForm ownerType="project" ownerId={projectId} label={`Step file: ${step.name}`} labelPrefix={`[${step.name}]`} />
      </div>
    </div>
  );
}
