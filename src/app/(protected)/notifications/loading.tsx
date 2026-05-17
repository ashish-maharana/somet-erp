import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function NotificationsLoading() {
  return (
    <main>
      <PageHeader title="Notifications" description="Event-based alerts for orders, stage changes, service due dates, assignments, and uploads." />
      <div className="space-y-3 p-4 md:p-6">
        <div className="flex gap-2">
          <div className="h-9 w-20 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        </div>
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
