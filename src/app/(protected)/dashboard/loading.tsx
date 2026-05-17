import { PageHeader } from "@/components/erp/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardLoading() {
  return (
    <main>
      <PageHeader title="Dashboard" description="Operational visibility across sales, execution, visits, service, and archive movement." />
      <div className="space-y-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="space-y-3">
                <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-8 w-20 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
                <div className="h-3 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-900" />
              </CardContent>
            </Card>
          ))}
        </div>
        <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <Card className="p-5">
            <CardContent className="space-y-3 p-0">
              <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
          <Card className="p-5">
            <CardContent className="space-y-3 p-0">
              <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
            </CardContent>
          </Card>
        </section>
        <section className="grid gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="space-y-3">
                <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                <div className="h-9 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
                <div className="h-9 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
    </main>
  );
}
