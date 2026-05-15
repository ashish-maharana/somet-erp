import { updateServiceStatusAction } from "@/app/actions/service";
import { Button } from "@/components/ui/button";
import type { ServiceStatus } from "@/types/erp";

const statuses: ServiceStatus[] = ["assigned", "in_progress", "resolved", "closed"];

export function ServiceStatusActions({ serviceRequestId }: { serviceRequestId: string }) {
  async function updateStatus(formData: FormData) {
    "use server";
    await updateServiceStatusAction(formData);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <form key={status} action={updateStatus}>
          <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
          <input type="hidden" name="status" value={status} />
          <Button variant="secondary">{status.replaceAll("_", " ")}</Button>
        </form>
      ))}
    </div>
  );
}
