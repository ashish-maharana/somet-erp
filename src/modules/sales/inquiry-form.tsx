"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createInquiryAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import type { ActionResponse } from "@/server/action-response";

const initialState: ActionResponse = { ok: true };

export function InquiryForm() {
  const [state, action] = useActionState(createInquiryAction, initialState);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <Input name="clientName" placeholder="Customer name" required />
      <Input name="phone" placeholder="Phone" />
      <Input name="location" placeholder="Location" />
      <Input name="productInterest" placeholder="Product interest" />
      <Input name="source" placeholder="Source" />
      <Input name="commitmentDate" type="date" />
      <Input name="architectName" placeholder="Architect" />
      <Input name="pmcName" placeholder="PMC" />
      <Textarea name="notes" placeholder="Notes" className="md:col-span-2" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      {state.ok && state.message ? <p className="text-sm text-emerald-700 dark:text-emerald-400 md:col-span-2">{state.message}</p> : null}
      <div className="md:col-span-2">
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Creating..." : "Create inquiry"}</Button>;
}
