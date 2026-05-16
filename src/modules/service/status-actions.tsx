import { updateServiceStatusSubmit } from "@/app/actions/service";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { isUuid } from "@/lib/uuid";
import type { ServiceStatus } from "@/types/erp";

const serviceTransitions: Record<ServiceStatus, ServiceStatus[]> = {
  open: ["assigned", "in_progress", "resolved", "closed"],
  assigned: ["in_progress", "resolved", "closed"],
  in_progress: ["resolved", "closed"],
  resolved: ["closed"],
  closed: []
};

export function ServiceStatusActions({ serviceRequestId, currentStatus }: { serviceRequestId: string; currentStatus: ServiceStatus }) {
  if (!isUuid(serviceRequestId)) {
    return <p className="text-xs text-amber-700 dark:text-amber-400">Status actions unavailable: invalid service request ID</p>;
  }
  const statuses = serviceTransitions[currentStatus];
  if (statuses.length === 0) {
    return <p className="text-xs text-zinc-500 dark:text-zinc-400">No further status transitions available.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <form key={status} action={updateServiceStatusSubmit}>
          <input type="hidden" name="serviceRequestId" value={serviceRequestId} />
          <input type="hidden" name="status" value={status} />
          <FormSubmitButton variant="secondary" idleLabel={status.replaceAll("_", " ")} pendingLabel="Updating..." />
        </form>
      ))}
    </div>
  );
}
