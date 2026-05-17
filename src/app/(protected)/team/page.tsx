import { Suspense } from "react";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TeamHeaderActions } from "@/modules/team/team-header-actions";
import { TeamRowActions } from "@/modules/team/team-row-actions";
import { listTeamMembers } from "@/repositories/team";
import { requirePermission } from "@/server/auth";

export default async function TeamPage() {
  await requirePermission("team.manage");

  return (
    <main>
      <PageHeader title="Team Management" description="Admin-only user provisioning, activation state, roles, and module permissions." actions={<TeamHeaderActions />} />
      <div className="space-y-6 p-4 md:p-6">
        <Suspense fallback={<TeamMembersSkeleton />}>
          <TeamMembersTable />
        </Suspense>
      </div>
    </main>
  );
}

function TeamMembersSkeleton() {
  return (
    <Card className="p-5">
      <CardContent className="space-y-3 p-0">
        <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      </CardContent>
    </Card>
  );
}

async function TeamMembersTable() {
  const members = await listTeamMembers();
  return (
    <DataTable
      data={members}
      empty="No team members."
      columns={[
        { key: "name", header: "Name", render: (row) => row.fullName },
        { key: "phone", header: "Phone", render: (row) => row.phone ?? "-" },
        { key: "roles", header: "Roles", render: (row) => row.roles.join(", ") || "-" },
        { key: "active", header: "Status", render: (row) => <StatusBadge value={row.isActive ? "active" : "archived"} /> },
        {
          key: "actions",
          header: "Actions",
          render: (row) => <TeamRowActions userId={row.id} isActive={row.isActive} currentRoleKeys={row.roleKeys} />
        }
      ]}
    />
  );
}
