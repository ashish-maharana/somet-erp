import { completeServiceVisitAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import type { ServiceVisitItem } from "@/types/erp";

export function ServiceVisitList({ serviceRequestId, visits }: { serviceRequestId: string; visits: ServiceVisitItem[] }) {
  async function complete(formData: FormData) {
    "use server";
    await completeServiceVisitAction(formData);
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
            <form action={complete} className="mt-2">
              <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
              <input type="hidden" name="serviceVisitId" value={visit.id} />
              <Button variant="secondary">Mark completed</Button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
