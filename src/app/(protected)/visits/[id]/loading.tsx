import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function VisitDetailLoading() {
  return (
    <main>
      <PageHeader title="Site Visit" description="Visit details, files, and activity timeline." />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <div className="space-y-6">
          <Card>
            <CardContent className="space-y-3 p-4">
              <div className="h-5 w-40 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-3 p-4">
              <div className="h-5 w-40 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="h-5 w-28 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
