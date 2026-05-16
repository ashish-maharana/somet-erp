import { confirmOrderSubmit, updateInquiryStageSubmit } from "@/app/actions/inquiries";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { isUuid } from "@/lib/uuid";
import type { InquiryListItem } from "@/types/erp";

export function InquiryRowActions({ inquiry }: { inquiry: InquiryListItem }) {
  if (!isUuid(inquiry.id)) {
    return <span className="text-xs text-amber-700 dark:text-amber-400">Action unavailable: invalid inquiry ID</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {inquiry.stage !== "order_confirmed" && inquiry.stage !== "lost" && inquiry.stage !== "archived" ? (
        <form action={confirmOrderSubmit}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <FormSubmitButton variant="secondary" idleLabel="Confirm order" pendingLabel="Confirming..." />
        </form>
      ) : null}
      {inquiry.stage !== "lost" && inquiry.stage !== "order_confirmed" ? (
        <form action={updateInquiryStageSubmit}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <input type="hidden" name="stage" value="lost" />
          <FormSubmitButton variant="ghost" idleLabel="Mark lost" pendingLabel="Updating..." />
        </form>
      ) : null}
    </div>
  );
}
