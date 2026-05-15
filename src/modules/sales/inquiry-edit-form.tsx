"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateInquiryAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import type { ActionResponse } from "@/server/action-response";
import type { InquiryDetail } from "@/types/erp";

export function InquiryEditForm({ inquiry }: { inquiry: InquiryDetail }) {
  const [state, action] = useActionState(updateInquiryAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="inquiryId" value={inquiry.id} />
      <Input name="clientName" defaultValue={inquiry.clientName} placeholder="Customer name" required />
      <Input name="phone" defaultValue={inquiry.phone ?? ""} placeholder="Phone" />
      <Input name="location" defaultValue={inquiry.location ?? ""} placeholder="Location" />
      <Input name="productInterest" defaultValue={inquiry.productInterest ?? ""} placeholder="Product interest" />
      <Input name="source" defaultValue={inquiry.source ?? ""} placeholder="Source" />
      <Input name="commitmentDate" type="date" defaultValue={inquiry.commitmentDate ?? ""} />
      <Input name="architectName" defaultValue={inquiry.architectName ?? ""} placeholder="Architect" />
      <Input name="pmcName" defaultValue={inquiry.pmcName ?? ""} placeholder="PMC" />
      <Input name="quotationStatus" defaultValue={inquiry.quotationStatus ?? ""} placeholder="Quotation status" />
      <Textarea name="notes" defaultValue={inquiry.notes ?? ""} placeholder="Notes" className="md:col-span-2" />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      {state.ok && state.message ? <p className="text-sm text-emerald-700 dark:text-emerald-400 md:col-span-2">{state.message}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Saving..." : "Save inquiry"}</Button>;
}
