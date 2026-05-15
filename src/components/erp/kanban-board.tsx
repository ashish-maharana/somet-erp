import { StatusBadge } from "@/components/ui/badge";
import type { InquiryListItem, InquiryStage } from "@/types/erp";

const stages: InquiryStage[] = ["new_inquiry", "drawing_stage", "quotation_stage", "order_confirmed", "lost", "archived"];

export function KanbanBoard({ inquiries }: { inquiries: InquiryListItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {stages.map((stage) => {
        const rows = inquiries.filter((inquiry) => inquiry.stage === stage);
        return (
          <section key={stage} className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between border-b border-zinc-200 p-3 dark:border-zinc-800">
              <StatusBadge value={stage} />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{rows.length}</span>
            </div>
            <div className="space-y-2 p-2">
              {rows.map((inquiry) => (
                <a key={inquiry.id} href={`/sales/${inquiry.id}`} className="block rounded-lg border border-zinc-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700">
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{inquiry.clientName}</p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{inquiry.productInterest ?? "No product noted"}</p>
                  {inquiry.commitmentDate ? <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500">Commitment {inquiry.commitmentDate}</p> : null}
                </a>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
