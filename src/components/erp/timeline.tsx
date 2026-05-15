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
        <div key={item.id} className="flex gap-3 p-4">
          <div className="mt-0.5 rounded-full border border-zinc-200 bg-zinc-50 p-2 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            <Clock3 size={14} />
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-950 dark:text-zinc-100">{item.description}</p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
              {item.actorName ?? "System"} · {new Date(item.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
      ))}
    </Card>
  );
}
