import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function SalesDetailLoading() {
  return (
    <main>
      <PageHeader title="Inquiry" description="Inquiry detail, follow-ups, quotation status, file attachments, and timeline." />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <Card className="p-5">
          <CardContent className="space-y-3 p-0">
            <div className="h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            <div className="h-40 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card className="p-5">
            <CardContent className="space-y-3 p-0">
              <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-10 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
          <Card className="p-5">
            <CardContent className="space-y-3 p-0">
              <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
