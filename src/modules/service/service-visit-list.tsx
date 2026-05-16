import { completeServiceVisitSubmit } from "@/app/actions/service";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { isUuid } from "@/lib/uuid";
import type { ServiceVisitItem } from "@/types/erp";

export function ServiceVisitList({ serviceRequestId, visits }: { serviceRequestId: string; visits: ServiceVisitItem[] }) {
  if (!isUuid(serviceRequestId)) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">Visit actions unavailable: invalid service request ID</p>;
  }

  if (visits.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">No service visits scheduled.</p>;

  return (
    <div className="space-y-2">
      {visits.map((visit) => (
        <div key={visit.id} className="rounded-xl border border-zinc-200/80 bg-white/70 p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{visit.scheduledDate}</p>
          {visit.notes ? <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{visit.notes}</p> : null}
          {visit.completedAt ? (
            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">Completed {new Date(visit.completedAt).toLocaleString()}</p>
          ) : (
            isUuid(visit.id) ? (
              <form action={completeServiceVisitSubmit} className="mt-2">
                <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
                <input type="hidden" name="serviceVisitId" value={visit.id} />
                <FormSubmitButton variant="secondary" idleLabel="Mark completed" pendingLabel="Completing..." />
              </form>
            ) : (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">Completion unavailable: invalid visit ID</p>
            )
          )}
        </div>
      ))}
    </div>
  );
}
