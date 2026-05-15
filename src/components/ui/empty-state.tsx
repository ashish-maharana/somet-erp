import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ title = "No records found", description, icon: Icon = Inbox, className }: { title?: string; description?: string; icon?: LucideIcon; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/40", className)}>
      <div className="mb-3 rounded-full border border-zinc-200 bg-white p-3 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <Icon size={20} />
      </div>
      <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{description}</p> : null}
    </div>
  );
}
