import { assignRoleAction, setTeamMemberActiveAction } from "@/app/actions/team";
import { PageHeader } from "@/components/erp/page-header";
import { DataTable } from "@/components/erp/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { ResetPasswordForm } from "@/modules/team/reset-password-form";
import { TeamMemberForm } from "@/modules/team/team-form";
import { listTeamMembers } from "@/repositories/team";
import { requirePermission } from "@/server/auth";

export default async function TeamPage() {
  await requirePermission("team.manage");
  const members = await listTeamMembers();

  async function setActive(formData: FormData) {
    "use server";
    await setTeamMemberActiveAction(formData);
  }

  async function assignRole(formData: FormData) {
    "use server";
    await assignRoleAction(formData);
  }

  return (
    <main>
      <PageHeader title="Team Management" description="Admin-only user provisioning, activation state, roles, and module permissions." />
      <div className="space-y-6 p-4 md:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Create team member</CardTitle>
          </CardHeader>
          <CardContent>
            <TeamMemberForm />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Password reset</CardTitle>
          </CardHeader>
          <CardContent>
            <ResetPasswordForm />
          </CardContent>
        </Card>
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
              render: (row) => (
                <div className="flex flex-wrap gap-2">
                  <form action={setActive}>
                    <input type="hidden" name="userId" value={row.id} />
                    <input type="hidden" name="isActive" value={String(!row.isActive)} />
                    <Button variant="secondary">{row.isActive ? "Deactivate" : "Activate"}</Button>
                  </form>
                  <form action={assignRole} className="flex gap-2">
                    <input type="hidden" name="userId" value={row.id} />
                    <Select name="roleKey" className="h-9 min-w-32" defaultValue="">
                      <option value="" disabled>Role</option>
                      <option value="admin">Admin</option>
                      <option value="sales">Sales</option>
                      <option value="operations">Operations</option>
                      <option value="supervisor">Supervisor</option>
                      <option value="service_team">Service</option>
                    </Select>
                    <Button variant="secondary">Set</Button>
                  </form>
                </div>
              )
            }
          ]}
        />
      </div>
    </main>
  );
}
