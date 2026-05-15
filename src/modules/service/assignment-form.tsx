"use client";

import { assignServiceAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { UserOption } from "@/types/erp";

async function submitAssignment(formData: FormData) {
  await assignServiceAction(formData);
}

export function ServiceAssignmentForm({ serviceRequestId, users }: { serviceRequestId: string; users: UserOption[] }) {
  return (
    <form action={submitAssignment} className="flex flex-col gap-2 md:flex-row">
      <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
      <Select name="assignedTo" required>
        <option value="">Assign service user</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{user.fullName}</option>
        ))}
      </Select>
      <Button variant="secondary">Assign</Button>
    </form>
  );
}
