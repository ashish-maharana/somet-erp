"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { generatePasswordResetAction } from "@/app/actions/team";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ActionResponse } from "@/server/action-response";

export function ResetPasswordForm() {
  const [state, action] = useActionState(generatePasswordResetAction, { ok: true } as ActionResponse<{ link: string | null }>);
  return (
    <form action={action} className="space-y-3">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">New users get an automatic setup email. Use this only to resend/troubleshoot.</p>
      <Input name="email" type="email" placeholder="User email" required />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p> : null}
      {state.ok && state.data?.link ? (
        <p className="break-all rounded-lg bg-zinc-100 p-3 text-xs text-zinc-800 ring-1 ring-zinc-200/80 dark:bg-zinc-800/70 dark:text-zinc-200 dark:ring-zinc-700">{state.data.link}</p>
      ) : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Generating..." : "Generate reset link"}</Button>;
}
