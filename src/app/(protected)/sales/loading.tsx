import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function SalesLoading() {
  return (
    <main>
      <PageHeader title="Sales" description="Track inquiries, quotation movement, follow-ups, and confirmed orders." />
      <div className="space-y-6 p-4 md:p-6">
        <Card className="rounded-xl border border-zinc-200 dark:border-zinc-800">
          <CardContent className="grid gap-3 p-4 md:grid-cols-[1fr_220px]">
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-zinc-200 dark:border-zinc-800">
          <CardContent className="space-y-3 p-4">
            <div className="h-5 w-40 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
            <div className="grid gap-3 md:grid-cols-3">
              <div className="h-28 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-28 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-28 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-xl border border-zinc-200 dark:border-zinc-800">
          <CardContent className="space-y-3 p-4">
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
