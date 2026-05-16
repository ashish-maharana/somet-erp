"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { updateInquiryAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { INQUIRY_SOURCE_OPTIONS, PRODUCT_INTEREST_OPTIONS, QUOTATION_STATUS_OPTIONS, isKnownOption } from "@/lib/form-options";
import type { ActionResponse } from "@/server/action-response";
import type { InquiryDetail } from "@/types/erp";

export function InquiryEditForm({ inquiry }: { inquiry: InquiryDetail }) {
  const [state, action] = useActionState(updateInquiryAction, { ok: true } as ActionResponse);
  const [productInterest, setProductInterest] = useState(
    isKnownOption(inquiry.productInterest, PRODUCT_INTEREST_OPTIONS) ? (inquiry.productInterest ?? "") : "__other__"
  );
  const [productInterestOther, setProductInterestOther] = useState(
    isKnownOption(inquiry.productInterest, PRODUCT_INTEREST_OPTIONS) ? "" : (inquiry.productInterest ?? "")
  );
  const [source, setSource] = useState(isKnownOption(inquiry.source, INQUIRY_SOURCE_OPTIONS) ? (inquiry.source ?? "") : "__other__");
  const [sourceOther, setSourceOther] = useState(isKnownOption(inquiry.source, INQUIRY_SOURCE_OPTIONS) ? "" : (inquiry.source ?? ""));
  const [quotationStatus, setQuotationStatus] = useState(
    isKnownOption(inquiry.quotationStatus, QUOTATION_STATUS_OPTIONS) ? (inquiry.quotationStatus ?? "") : "__other__"
  );
  const [quotationStatusOther, setQuotationStatusOther] = useState(
    isKnownOption(inquiry.quotationStatus, QUOTATION_STATUS_OPTIONS) ? "" : (inquiry.quotationStatus ?? "")
  );

  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <input type="hidden" name="inquiryId" value={inquiry.id} />
      <Input name="clientName" defaultValue={inquiry.clientName} placeholder="Customer name" required />
      <Input name="phone" defaultValue={inquiry.phone ?? ""} placeholder="Phone" />
      <Input name="location" defaultValue={inquiry.location ?? ""} placeholder="Location" />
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
      <Input name="commitmentDate" type="date" defaultValue={inquiry.commitmentDate ?? ""} />
      <Input name="architectName" defaultValue={inquiry.architectName ?? ""} placeholder="Architect" />
      <Input name="pmcName" defaultValue={inquiry.pmcName ?? ""} placeholder="PMC" />
      <div className="space-y-2">
        <Select value={quotationStatus} onChange={(event) => setQuotationStatus(event.target.value)}>
          <option value="">Select quotation status</option>
          {QUOTATION_STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
          <option value="__other__">Other</option>
        </Select>
        {quotationStatus === "__other__" ? (
          <Input value={quotationStatusOther} onChange={(event) => setQuotationStatusOther(event.target.value)} placeholder="Enter quotation status" />
        ) : null}
        <input type="hidden" name="quotationStatusOtherSelected" value={String(quotationStatus === "__other__")} />
        <input type="hidden" name="quotationStatus" value={quotationStatus === "__other__" ? quotationStatusOther : quotationStatus} />
      </div>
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
