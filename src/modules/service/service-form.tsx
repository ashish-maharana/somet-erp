"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createServiceRequestAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionResponse } from "@/server/action-response";

export function ServiceRequestForm() {
  const [state, action] = useActionState(createServiceRequestAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <Input name="clientNameManual" placeholder="Client name for manual request" />
      <Select name="urgency" defaultValue="normal">
        <option value="normal">Normal</option>
        <option value="urgent">Urgent</option>
        <option value="emergency">Emergency</option>
      </Select>
      <Input name="scheduledAt" type="datetime-local" />
      <Textarea name="issueDescription" placeholder="Issue description" className="md:col-span-2" required />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Creating..." : "Create request"}</Button>;
}
