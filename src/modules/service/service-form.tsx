"use client";

import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { createServiceRequestAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { ActionResponse } from "@/server/action-response";
import type { ClientOption } from "@/repositories/service";

export function ServiceRequestForm({
  projectOptions = [],
  clientOptions = []
}: {
  projectOptions?: { id: string; label: string }[];
  clientOptions?: ClientOption[];
}) {
  const [state, action] = useActionState(createServiceRequestAction, { ok: true } as ActionResponse);
  const [clientSearch, setClientSearch] = useState("");
  const clientLookup = useMemo(() => {
    const map = new Map<string, string>();
    clientOptions.forEach((client) => {
      const label = `${client.name}${client.phone ? ` (${client.phone})` : ""}`;
      map.set(label, client.id);
    });
    return map;
  }, [clientOptions]);
  const selectedClientId = clientLookup.get(clientSearch) ?? "";

  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      {projectOptions.length > 0 ? (
        <Select name="projectId" defaultValue="">
          <option value="">Select linked project (optional)</option>
          {projectOptions.map((project) => (
            <option key={project.id} value={project.id}>
              {project.label}
            </option>
          ))}
        </Select>
      ) : (
        <input type="hidden" name="projectId" value="" />
      )}
      {clientOptions.length > 0 ? (
        <>
          <Input
            list="service-client-options"
            value={clientSearch}
            onChange={(event) => setClientSearch(event.target.value)}
            placeholder="Search existing client (optional)"
          />
          <datalist id="service-client-options">
            {clientOptions.map((client) => {
              const label = `${client.name}${client.phone ? ` (${client.phone})` : ""}`;
              return <option key={client.id} value={label} />;
            })}
          </datalist>
          <input type="hidden" name="clientId" value={selectedClientId} />
        </>
      ) : (
        <input type="hidden" name="clientId" value="" />
      )}
      <Input name="clientNameManual" placeholder="Manual client name (optional fallback)" />
      <Select name="urgency" defaultValue="normal">
        <option value="normal">Normal</option>
        <option value="urgent">Urgent</option>
        <option value="emergency">Emergency</option>
      </Select>
      <Input name="scheduledAt" type="datetime-local" />
      <Textarea name="issueDescription" placeholder="Issue description" className="md:col-span-2" required />
      {!state.ok ? <p className="text-sm text-red-600 dark:text-red-400 md:col-span-2">{state.error}</p> : null}
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const status = useFormStatus();
  return <Button disabled={status.pending}>{status.pending ? "Creating..." : "Create request"}</Button>;
}
