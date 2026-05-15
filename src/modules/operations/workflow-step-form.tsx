"use client";

import { useState } from "react";
import { updateWorkflowStepAction } from "@/app/actions/workflows";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FileUploadForm } from "@/modules/files/file-upload-form";
import type { WorkflowStepItem } from "@/types/erp";

async function submitWorkflowStep(formData: FormData) {
  await updateWorkflowStepAction(formData);
}

export function WorkflowStepForm({ projectId, step }: { projectId: string; step: WorkflowStepItem }) {
  const [status, setStatus] = useState(step.status);
  return (
    <form action={submitWorkflowStep} className="rounded-xl border border-zinc-200/80 bg-white/70 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
      <input type="hidden" name="projectId" value={projectId} />
      <input type="hidden" name="projectStepId" value={step.id} />
      <input type="hidden" name="isClosingStep" value={String(step.key === "job_closed")} />
      <p className="mb-2 text-sm font-semibold text-zinc-950 dark:text-zinc-100">{step.name}</p>
      <div className="grid gap-2">
        <Select name="status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
          <option value="skipped">Skipped</option>
        </Select>
        <Input name="dueDate" type="date" defaultValue={step.dueDate ?? ""} />
        <Textarea name="notes" defaultValue={step.notes ?? ""} placeholder="Step notes" />
        {status === "blocked" ? <Input name="blockedReason" defaultValue={step.blockedReason ?? ""} placeholder="Blocked reason" /> : null}
        <Button variant="secondary">Update step</Button>
      </div>
      <div className="mt-3">
        <FileUploadForm ownerType="project" ownerId={projectId} label={`Step file: ${step.name}`} />
      </div>
    </form>
  );
}
