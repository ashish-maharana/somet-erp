"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createServiceVisitAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionResponse } from "@/server/action-response";
import type { UserOption } from "@/types/erp";

export function ServiceVisitForm({ serviceRequestId, users = [] }: { serviceRequestId: string; users?: UserOption[] }) {
  const [state, action] = useActionState(createServiceVisitAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
      <Select name="assignedTo" defaultValue="">
        <option value="">Assign service user (optional)</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.fullName}
          </option>
        ))}
      </Select>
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
