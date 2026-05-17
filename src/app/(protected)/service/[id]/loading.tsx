import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function ServiceDetailLoading() {
  return (
    <main>
      <PageHeader title="Service" description="Service status, scheduling, files, and resolution history." />
      <div className="grid gap-6 p-4 xl:grid-cols-[1fr_380px] xl:p-6">
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="space-y-3 p-4">
                <div className="h-5 w-40 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
                <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
                <div className="h-10 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              </CardContent>
            </Card>
          ))}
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
