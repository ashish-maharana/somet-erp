import { Clock3 } from "lucide-react";
import type { ActivityItem } from "@/types/erp";
import { Card } from "@/components/ui/card";

export function Timeline({ items }: { items: ActivityItem[] }) {
  if (items.length === 0) {
    return <Card className="p-6 text-sm text-zinc-500 dark:text-zinc-400">No activity yet.</Card>;
  }

  return (
    <Card className="divide-y divide-zinc-100 dark:divide-zinc-800">
      {items.map((item) => (
        <div key={item.id} className="flex items-start gap-3 p-4">
          <div className="mt-0.5 inline-flex size-9 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Clock3 size={14} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium leading-6 text-zinc-950 dark:text-zinc-100">{item.description}</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              {item.actorName ?? "System"} | {new Date(item.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </Card>
  );
}
