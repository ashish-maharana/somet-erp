 "use client";

import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/ui/badge";
import type { InquiryListItem, InquiryStage } from "@/types/erp";

const stages: InquiryStage[] = ["new_inquiry", "drawing_stage", "quotation_stage", "order_confirmed", "lost", "archived"];
const INITIAL_COLUMN_LIMIT = 30;
const LOAD_MORE_STEP = 20;

function initialVisibleByStage() {
  return stages.reduce(
    (acc, stage) => {
      acc[stage] = INITIAL_COLUMN_LIMIT;
      return acc;
    },
    {} as Record<InquiryStage, number>
  );
}

export function KanbanBoard({ inquiries }: { inquiries: InquiryListItem[] }) {
  const [visibleByStage, setVisibleByStage] = useState<Record<InquiryStage, number>>(initialVisibleByStage);
  const byStage = useMemo(
    () =>
      stages.reduce(
        (acc, stage) => {
          acc[stage] = inquiries.filter((inquiry) => inquiry.stage === stage);
          return acc;
        },
        {} as Record<InquiryStage, InquiryListItem[]>
      ),
    [inquiries]
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {stages.map((stage) => {
        const rows = byStage[stage];
        const visible = visibleByStage[stage] ?? INITIAL_COLUMN_LIMIT;
        const visibleRows = rows.slice(0, visible);
        const remaining = rows.length - visibleRows.length;

        return (
          <section key={stage} className="min-w-0 rounded-xl border border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between border-b border-zinc-200 p-3 dark:border-zinc-800">
              <StatusBadge value={stage} />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{rows.length}</span>
            </div>
            <div className="space-y-2 p-2">
              {visibleRows.map((inquiry) => (
                <a key={inquiry.id} href={`/sales/${inquiry.id}`} className="block rounded-lg border border-zinc-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700">
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{inquiry.clientName}</p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{inquiry.productInterest ?? "No product noted"}</p>
                  {inquiry.commitmentDate ? <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-500">Commitment {inquiry.commitmentDate}</p> : null}
                </a>
              ))}
              {remaining > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleByStage((prev) => ({
                      ...prev,
                      [stage]: prev[stage] + LOAD_MORE_STEP
                    }))
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-all duration-300 ease-out hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Load more ({remaining})
                </button>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}
