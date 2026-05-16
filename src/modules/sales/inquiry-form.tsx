"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { createInquiryAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { INQUIRY_SOURCE_OPTIONS, PRODUCT_INTEREST_OPTIONS } from "@/lib/form-options";
import type { ActionResponse } from "@/server/action-response";

const initialState: ActionResponse = { ok: true };

export function InquiryForm() {
  const [state, action] = useActionState(createInquiryAction, initialState);
  const [productInterest, setProductInterest] = useState<string>("");
  const [productInterestOther, setProductInterestOther] = useState("");
  const [source, setSource] = useState<string>("");
  const [sourceOther, setSourceOther] = useState("");

  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <Input name="clientName" placeholder="Customer name" required />
      <Input name="phone" placeholder="Phone" />
      <Input name="location" placeholder="Location" />
      <div className="space-y-2">
        <Select value={productInterest} onChange={(event) => setProductInterest(event.target.value)}>
          <option value="">Select product interest</option>
          {PRODUCT_INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
          <option value="__other__">Other</option>
        </Select>
        {productInterest === "__other__" ? (
          <Input value={productInterestOther} onChange={(event) => setProductInterestOther(event.target.value)} placeholder="Enter product interest" />
        ) : null}
        <input type="hidden" name="productInterestOtherSelected" value={String(productInterest === "__other__")} />
        <input type="hidden" name="productInterest" value={productInterest === "__other__" ? productInterestOther : productInterest} />
      </div>
      <div className="space-y-2">
        <Select value={source} onChange={(event) => setSource(event.target.value)}>
          <option value="">Select source</option>
          {INQUIRY_SOURCE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
          <option value="__other__">Other</option>
        </Select>
        {source === "__other__" ? <Input value={sourceOther} onChange={(event) => setSourceOther(event.target.value)} placeholder="Enter source" /> : null}
        <input type="hidden" name="sourceOtherSelected" value={String(source === "__other__")} />
        <input type="hidden" name="source" value={source === "__other__" ? sourceOther : source} />
      </div>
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
