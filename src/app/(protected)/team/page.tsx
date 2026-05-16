import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { TeamHeaderActions } from "@/modules/team/team-header-actions";
import { TeamRowActions } from "@/modules/team/team-row-actions";
import { listTeamMembers } from "@/repositories/team";
import { requirePermission } from "@/server/auth";

export default async function TeamPage() {
  await requirePermission("team.manage");
  const members = await listTeamMembers();

  return (
    <main>
      <PageHeader title="Team Management" description="Admin-only user provisioning, activation state, roles, and module permissions." actions={<TeamHeaderActions />} />
      <div className="space-y-6 p-4 md:p-6">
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
      </div>
    </main>
  );
}
