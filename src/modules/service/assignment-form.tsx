"use client";

import { assignServiceSubmit } from "@/app/actions/service";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { Select } from "@/components/ui/select";
import type { UserOption } from "@/types/erp";

export function ServiceAssignmentForm({ serviceRequestId, users }: { serviceRequestId: string; users: UserOption[] }) {
  return (
    <form action={assignServiceSubmit} className="flex flex-col gap-2 md:flex-row">
      <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
      <Select name="assignedTo" required>
        <option value="">Assign service user</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>{user.fullName}</option>
        ))}
      </Select>
      <FormSubmitButton variant="secondary" idleLabel="Assign" pendingLabel="Assigning..." />
    </form>
  );
}
