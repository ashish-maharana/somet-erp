import { completeFollowupAction } from "@/app/actions/inquiries";
import { Button } from "@/components/ui/button";
import type { FollowupItem } from "@/types/erp";

export function FollowupList({ inquiryId, followups }: { inquiryId: string; followups: FollowupItem[] }) {
  async function complete(formData: FormData) {
    "use server";
    await completeFollowupAction(formData);
  }

  if (followups.length === 0) return <p className="text-sm text-zinc-500 dark:text-zinc-400">No follow-ups yet.</p>;

  return (
    <div className="space-y-2">
      {followups.map((followup) => (
        <div key={followup.id} className="rounded-xl border border-zinc-200/80 bg-white/70 p-3 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
          <p className="font-medium text-zinc-950 dark:text-zinc-100">{followup.notes}</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {followup.type} - {followup.actorName ?? "System"} {followup.dueAt ? `- due ${new Date(followup.dueAt).toLocaleString()}` : ""}
          </p>
          {followup.completedAt ? (
            <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">Completed {new Date(followup.completedAt).toLocaleString()}</p>
          ) : (
            <form action={complete} className="mt-2">
              <input type="hidden" name="inquiryId" value={inquiryId} />
              <input type="hidden" name="followupId" value={followup.id} />
              <Button variant="secondary">Complete</Button>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}
