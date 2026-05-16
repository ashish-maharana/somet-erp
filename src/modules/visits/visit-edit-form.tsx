"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateSiteVisitAction } from "@/app/actions/visits";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { VisitActivitiesField } from "@/modules/visits/activities-field";
import type { ActionResponse } from "@/server/action-response";
import type { SiteVisitItem } from "@/repositories/visits";

export function VisitEditForm({ visit }: { visit: SiteVisitItem }) {
  const [state, action] = useActionState(updateSiteVisitAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="visitId" value={visit.id} />
      <Select name="visitType" defaultValue={visit.visitType}>
        <option value="planned">Planned</option>
        <option value="unplanned">Unplanned</option>
      </Select>
      <Input name="visitDate" type="date" defaultValue={visit.visitDate} required />
      <Input name="visitTime" type="time" defaultValue={visit.visitTime ?? ""} />
      <VisitActivitiesField name="activities" defaultActivities={visit.activities} />
      <Textarea name="notes" defaultValue={visit.notes ?? ""} placeholder="Visit notes" className="md:col-span-2" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Saving..." : "Save visit"}</Button>;
}
