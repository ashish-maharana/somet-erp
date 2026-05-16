"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Upload } from "lucide-react";
import { uploadFileAction } from "@/app/actions/files";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FILE_INPUT_ACCEPT } from "@/lib/file-upload-policy";
import type { ActionResponse } from "@/server/action-response";
import type { FileOwnerType } from "@/types/erp";

export function FileUploadForm({
  ownerType,
  ownerId,
  label,
  labelPrefix
}: {
  ownerType: FileOwnerType;
  ownerId: string;
  label?: string;
  labelPrefix?: string;
}) {
  const [state, action] = useActionState(uploadFileAction, { ok: true } as ActionResponse);
  return (
    <form action={action} className="space-y-3 rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 p-4 dark:border-zinc-700 dark:bg-zinc-950/40">
      <input type="hidden" name="ownerType" value={ownerType} />
      <input type="hidden" name="ownerId" value={ownerId} />
      {labelPrefix ? <input type="hidden" name="labelPrefix" value={labelPrefix} /> : null}
      <Input name="label" placeholder={label ?? "File label"} />
      <input
        name="file"
        type="file"
        multiple
        accept={FILE_INPUT_ACCEPT}
        className="block w-full text-sm text-zinc-500 file:mr-3 file:rounded-lg file:border file:border-zinc-300 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-900 hover:file:bg-zinc-50 dark:text-zinc-400 dark:file:border-zinc-700 dark:file:bg-zinc-900 dark:file:text-zinc-100 dark:hover:file:bg-zinc-800"
        required
      />
      <p className="text-xs text-zinc-500 dark:text-zinc-400">Allowed: JPG, PNG, WEBP, GIF, PDF, DOC, DOCX · Max 10MB each · Up to 5 files.</p>
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-300">{state.error}</p> : null}
      {state.ok && state.message ? <p className="text-sm text-emerald-600 dark:text-emerald-300">{state.message}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return (
    <Button className="w-full" variant="primary" disabled={status.pending}>
      <Upload size={16} />
      {status.pending ? "Uploading..." : "Upload file"}
    </Button>
  );
}
