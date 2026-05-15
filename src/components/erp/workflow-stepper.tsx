import { CheckCircle2, Circle, CircleDashed } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import type { WorkflowStepItem } from "@/types/erp";

export function WorkflowStepper({ steps }: { steps: WorkflowStepItem[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {steps.map((step) => {
        const Icon = step.status === "completed" ? CheckCircle2 : step.status === "in_progress" ? CircleDashed : Circle;
        return (
          <div key={step.id} className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Icon className="text-zinc-700 dark:text-zinc-300" size={18} />
                <div>
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{step.name}</p>
                  {step.completedAt ? <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Completed {new Date(step.completedAt).toLocaleDateString()}</p> : null}
                </div>
              </div>
              <StatusBadge value={step.status} />
            </div>
            {step.notes ? <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">{step.notes}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
