import { updateInquiryStageSubmit } from "@/app/actions/inquiries";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { isUuid } from "@/lib/uuid";
import type { InquiryDetail, InquiryStage } from "@/types/erp";

const transitions: { stage: InquiryStage; label: string }[] = [
  { stage: "new_inquiry", label: "New" },
  { stage: "drawing_stage", label: "Drawing" },
  { stage: "quotation_stage", label: "Quotation" },
  { stage: "lost", label: "Lost" },
  { stage: "archived", label: "Archive" }
];

export function InquiryLifecycleActions({ inquiry }: { inquiry: InquiryDetail }) {
  if (!isUuid(inquiry.id)) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">Stage actions unavailable: invalid inquiry ID</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {transitions.map((transition) => (
        <form key={transition.stage} action={updateInquiryStageSubmit}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <input type="hidden" name="stage" value={transition.stage} />
          <FormSubmitButton
            variant={inquiry.stage === transition.stage ? "primary" : "secondary"}
            disabled={inquiry.stage === transition.stage}
            idleLabel={transition.label}
            pendingLabel="Updating..."
          />
        </form>
      ))}
    </div>
  );
}
