"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createTeamMemberAction } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionResponse } from "@/server/action-response";

export function TeamMemberForm() {
  const [state, action] = useActionState(createTeamMemberAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-3">
      <Input name="fullName" placeholder="Full name" required />
      <Input name="email" type="email" placeholder="Email" required />
      <Select name="roleKey" defaultValue="sales">
        <option value="admin">Admin</option>
        <option value="sales">Sales</option>
        <option value="operations">Operations</option>
        <option value="supervisor">Supervisor</option>
        <option value="service_team">Service Team</option>
      </Select>
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-3">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Creating..." : "Create user"}</Button>;
}
