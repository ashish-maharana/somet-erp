import { Suspense } from "react";
import { AlertTriangle, BriefcaseBusiness, CalendarClock, Handshake } from "lucide-react";
import { PageHeader } from "@/components/erp/page-header";
import { KpiCard } from "@/components/erp/kpi-card";
import { DataTable } from "@/components/erp/data-table";
import { Timeline } from "@/components/erp/timeline";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getDashboardQueues, getDashboardSummary } from "@/repositories/dashboard";
import { listProjects } from "@/repositories/projects";
import { listActivity } from "@/repositories/activity";
import { requirePermission } from "@/server/auth";

export default async function DashboardPage() {
  await requirePermission("dashboard.read");
  const summary = await safeDashboardCall(getDashboardSummary, {
    activeProjects: 0,
    openInquiries: 0,
    overdueCommitments: 0,
    serviceDue: 0
  });

  return (
    <main>
      <PageHeader title="Dashboard" description="Operational visibility across sales, execution, visits, service, and archive movement." />
      <div className="space-y-6 p-4 md:p-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Active projects" value={summary.activeProjects} icon={BriefcaseBusiness} />
          <KpiCard label="Open inquiries" value={summary.openInquiries} icon={Handshake} />
          <KpiCard label="Overdue commitments" value={summary.overdueCommitments} icon={AlertTriangle} note="Needs sales follow-up" />
          <KpiCard label="Service due" value={summary.serviceDue} icon={CalendarClock} note="Due now or earlier" />
        </div>
        <section className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <Suspense fallback={<TableSkeleton />}>
            <ProjectsSection />
          </Suspense>
          <Suspense fallback={<TimelineSkeleton />}>
            <ActivitySection />
          </Suspense>
        </section>
        <Suspense fallback={<QueueSkeleton />}>
          <QueuesSection />
        </Suspense>
      </div>
    </main>
  );
}

async function safeDashboardCall<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch {
    return fallback;
  }
}

function QueueCard({ title, items }: { title: string; items: string[] }) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{title}</p>
        <div className="mt-3 space-y-2">
          {items.length === 0 ? <p className="text-sm text-zinc-500 dark:text-zinc-400">Clear</p> : items.map((item) => <p key={item} className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-700 ring-1 ring-zinc-200/80 dark:bg-zinc-800/70 dark:text-zinc-300 dark:ring-zinc-700">{item}</p>)}
        </div>
      </CardContent>
    </Card>
  );
}

async function ProjectsSection() {
  const projects = await safeDashboardCall(() => listProjects({ status: "active" }), []);
  return (
    <DataTable
      data={projects}
      empty="No active projects."
      columns={[
        { key: "order", header: "Order", render: (row) => row.orderCode },
        { key: "client", header: "Client", render: (row) => row.clientName },
        { key: "supervisor", header: "Supervisor", render: (row) => row.supervisorName ?? "Unassigned" },
        { key: "progress", header: "Progress", render: (row) => `${row.completedSteps}/${row.totalSteps}` },
        { key: "status", header: "Status", render: (row) => <StatusBadge value={row.status} /> }
      ]}
    />
  );
}

async function ActivitySection() {
  const activity = await safeDashboardCall(() => listActivity(), []);
  return <Timeline items={activity} />;
}

async function QueuesSection() {
  const queues = await safeDashboardCall(getDashboardQueues, {
    overdueInquiries: [],
    blockedSteps: [],
    dueService: [],
    unassignedProjects: []
  });
  return (
    <section className="grid gap-4 lg:grid-cols-4">
      <QueueCard title="Overdue inquiries" items={queues.overdueInquiries.map((item) => `${item.clientName} - ${item.commitmentDate ?? "-"}`)} />
      <QueueCard title="Blocked operations" items={queues.blockedSteps.map((item) => `${item.stepName} - ${item.reason ?? "Blocked"}`)} />
      <QueueCard title="Service due" items={queues.dueService.map((item) => `${item.clientName} - ${item.serviceDueAt ?? "-"}`)} />
      <QueueCard title="Unassigned projects" items={queues.unassignedProjects.map((item) => item.clientName)} />
    </section>
  );
}

function TableSkeleton() {
  return (
    <Card className="p-5">
      <CardContent className="space-y-3 p-0">
        <div className="h-4 w-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-14 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      </CardContent>
    </Card>
  );
}

function TimelineSkeleton() {
  return (
    <Card className="p-5">
      <CardContent className="space-y-3 p-0">
        <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      </CardContent>
    </Card>
  );
}

function QueueSkeleton() {
  return (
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
  );
}
