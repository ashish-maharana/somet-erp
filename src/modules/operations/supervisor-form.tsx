"use client";

import { assignSupervisorSubmit } from "@/app/actions/workflows";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { Select } from "@/components/ui/select";
import { isUuid } from "@/lib/uuid";
import type { UserOption } from "@/types/erp";

export function SupervisorAssignmentForm({ projectId, users }: { projectId: string; users: UserOption[] }) {
  if (!isUuid(projectId)) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">Supervisor assignment unavailable: invalid project ID</p>;
  }

  const validUsers = users.filter((user) => isUuid(user.id));
  if (validUsers.length === 0) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">No active supervisors available. Create/activate one in Team Management.</p>;
  }

  return (
    <form action={assignSupervisorSubmit} className="flex flex-col gap-2 md:flex-row md:items-center">
      <input type="hidden" name="projectId" value={projectId} />
      <Select name="supervisorId" required className="md:flex-1">
        <option value="">Select supervisor</option>
        {validUsers.map((user) => (
          <option key={user.id} value={user.id}>{user.fullName}</option>
        ))}
      </Select>
      <FormSubmitButton  className="shrink-0 whitespace-nowrap md:min-w-[170px]" variant="secondary" idleLabel="Assign Supervisor" pendingLabel="Assigning..." />
    </form>
  );
}
