"use client";

import { assignSupervisorAction } from "@/app/actions/workflows";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { UserOption } from "@/types/erp";

async function submitSupervisor(formData: FormData) {
  await assignSupervisorAction(formData);
}

export function SupervisorAssignmentForm({ projectId, users }: { projectId: string; users: UserOption[] }) {
  return (
    <form action={submitSupervisor} className="flex flex-col gap-2 md:flex-row">
      <input type="hidden" name="projectId" value={projectId} />
      <Select name="supervisorId" required>
        <option value="">Select supervisor</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{user.fullName}</option>
        ))}
      </Select>
      <Button variant="secondary">Assign supervisor</Button>
    </form>
  );
}
