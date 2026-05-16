"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createFollowupAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FOLLOWUP_TYPE_OPTIONS } from "@/lib/form-options";
import type { ActionResponse } from "@/server/action-response";

export function FollowupForm({ inquiryId }: { inquiryId: string }) {
  const [state, action] = useActionState(createFollowupAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <Select name="type" defaultValue="follow_up">
        {FOLLOWUP_TYPE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option.replaceAll("_", " ")}
          </option>
        ))}
      </Select>
      <Input name="dueAt" type="datetime-local" />
      <Textarea name="notes" placeholder="Follow-up notes" required />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Adding..." : "Add follow-up"}</Button>;
}
