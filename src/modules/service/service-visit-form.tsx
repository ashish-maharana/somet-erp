"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createServiceVisitAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import type { ActionResponse } from "@/server/action-response";

export function ServiceVisitForm({ serviceRequestId }: { serviceRequestId: string }) {
  const [state, action] = useActionState(createServiceVisitAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
      <Input name="scheduledDate" type="date" required />
      <Textarea name="notes" placeholder="Visit notes" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Scheduling..." : "Schedule visit"}</Button>;
}
