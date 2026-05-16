"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createSiteVisitAction } from "@/app/actions/visits";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { VisitActivitiesField } from "@/modules/visits/activities-field";
import type { ActionResponse } from "@/server/action-response";

export function SiteVisitForm({ projectOptions }: { projectOptions: { id: string; label: string }[] }) {
  const [state, action] = useActionState(createSiteVisitAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <Select name="projectId" required>
        <option value="">Select project</option>
        {projectOptions.map((project) => (
          <option key={project.id} value={project.id}>
            {project.label}
          </option>
        ))}
      </Select>
      <Select name="visitType" defaultValue="planned">
        <option value="planned">Planned</option>
        <option value="unplanned">Unplanned</option>
      </Select>
      <Input name="visitDate" type="date" required />
      <Input name="visitTime" type="time" />
      <VisitActivitiesField name="activities" />
      <Textarea name="notes" placeholder="Visit notes" className="md:col-span-2" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Logging..." : "Log visit"}</Button>;
}
