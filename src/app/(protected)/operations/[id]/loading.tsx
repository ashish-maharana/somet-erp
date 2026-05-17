import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function OperationDetailLoading() {
  return (
    <main>
      <PageHeader title="Operation Workflow" description="Execution progress is stored as dynamic workflow steps, not hardcoded booleans." />
      <div className="space-y-6 p-4 md:p-6">
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-24 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
