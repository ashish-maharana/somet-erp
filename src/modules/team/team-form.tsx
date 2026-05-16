"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createTeamMemberAction } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RoleChipSelect } from "@/modules/team/role-chip-select";
import type { ActionResponse } from "@/server/action-response";

export function TeamMemberForm() {
  const [state, action] = useActionState(createTeamMemberAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <Input name="fullName" placeholder="Full name" required />
      <Input name="email" type="email" placeholder="Email" required />
      <div className="md:col-span-2">
        <RoleChipSelect name="roleKeys" defaultSelected={["sales"]} />
      </div>
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      <div className="md:col-span-2">
        <SubmitButton />
      </div>
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Creating..." : "Create user"}</Button>;
}
