"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createQuotationAction } from "@/app/actions/quotations";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionResponse } from "@/server/action-response";

export function QuotationForm({ inquiryId }: { inquiryId: string }) {
  const [state, action] = useActionState(createQuotationAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="inquiryId" value={inquiryId} />
      <Input name="amount" type="number" min="0" step="0.01" placeholder="Amount" />
      <Select name="status" defaultValue="draft">
        <option value="draft">Draft</option>
        <option value="sent">Sent</option>
        <option value="approved">Approved</option>
        <option value="rejected">Rejected</option>
        <option value="expired">Expired</option>
      </Select>
      <Input name="sentAt" type="datetime-local" />
      <Textarea name="notes" placeholder="Quotation notes" className="md:col-span-2" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      {state.ok && state.message ? <p className="text-sm text-emerald-700 dark:text-emerald-400 md:col-span-2">{state.message}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Saving..." : "Create quotation"}</Button>;
}
