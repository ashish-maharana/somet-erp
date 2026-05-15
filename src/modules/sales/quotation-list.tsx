import { updateQuotationStatusAction } from "@/app/actions/quotations";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { QuotationItem, QuotationStatus } from "@/types/erp";

const statuses: QuotationStatus[] = ["sent", "approved", "rejected", "expired"];

export function QuotationList({ quotations }: { quotations: QuotationItem[] }) {
  async function updateStatus(formData: FormData) {
    "use server";
    await updateQuotationStatusAction(formData);
  }

  if (quotations.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">No quotations created yet.</p>;

  return (
    <div className="space-y-3">
      {quotations.map((quotation) => (
        <div key={quotation.id} className="rounded-xl border border-zinc-200/80 bg-white/70 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{quotation.quotationNumber}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Revision {quotation.revision} - {quotation.amount == null ? "Amount pending" : `INR ${quotation.amount.toLocaleString("en-IN")}`}
              </p>
            </div>
            <StatusBadge value={quotation.status} />
          </div>
          {quotation.notes ? <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{quotation.notes}</p> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {statuses.map((status) => (
              <form key={status} action={updateStatus}>
                <input type="hidden" name="quotationId" value={quotation.id} />
                <input type="hidden" name="inquiryId" value={quotation.inquiryId} />
                <input type="hidden" name="status" value={status} />
                <Button variant="secondary" disabled={quotation.status === status}>
                  {status}
                </Button>
              </form>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
