import { confirmOrderAction, updateInquiryStageAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import type { InquiryListItem } from "@/types/erp";

export function InquiryRowActions({ inquiry }: { inquiry: InquiryListItem }) {
  async function confirm(formData: FormData) {
    "use server";
    await confirmOrderAction(formData);
  }

  async function markLost(formData: FormData) {
    "use server";
    await updateInquiryStageAction(formData);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {inquiry.stage !== "order_confirmed" && inquiry.stage !== "lost" && inquiry.stage !== "archived" ? (
        <form action={confirm}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <Button variant="secondary">Confirm order</Button>
        </form>
      ) : null}
      {inquiry.stage !== "lost" && inquiry.stage !== "order_confirmed" ? (
        <form action={markLost}>
          <input type="hidden" name="inquiryId" value={inquiry.id} />
          <input type="hidden" name="stage" value="lost" />
          <Button variant="ghost">Mark lost</Button>
        </form>
      ) : null}
    </div>
  );
}
