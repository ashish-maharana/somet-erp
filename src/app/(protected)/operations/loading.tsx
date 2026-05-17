import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function OperationsLoading() {
  return (
    <main>
      <PageHeader title="Operations" description="Dynamic execution workflows, progress, assignment, and closure tracking." />
      <div className="space-y-6 p-4 md:p-6">
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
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
