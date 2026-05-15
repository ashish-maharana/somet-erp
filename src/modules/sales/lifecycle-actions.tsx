import { updateInquiryStageAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import type { InquiryDetail, InquiryStage } from "@/types/erp";

const transitions: { stage: InquiryStage; label: string }[] = [
  { stage: "new_inquiry", label: "New" },
  { stage: "drawing_stage", label: "Drawing" },
  { stage: "quotation_stage", label: "Quotation" },
  { stage: "lost", label: "Lost" },
  { stage: "archived", label: "Archive" }
];

export function InquiryLifecycleActions({ inquiry }: { inquiry: InquiryDetail }) {
  async function updateStage(formData: FormData) {
    "use server";
    await updateInquiryStageAction(formData);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {transitions.map((transition) => (
        <form key={transition.stage} action={updateStage}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <input type="hidden" name="stage" value={transition.stage} />
          <Button variant={inquiry.stage === transition.stage ? "primary" : "secondary"} disabled={inquiry.stage === transition.stage}>
            {transition.label}
          </Button>
        </form>
      ))}
    </div>
  );
}
