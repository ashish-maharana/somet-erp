"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { assignServiceRequest, completeServiceVisit, createServiceRequest, createServiceVisit, updateServiceStatus } from "@/repositories/service";
import { createNotification } from "@/repositories/notifications";
import { writeActivity } from "@/repositories/activity";
import { assignServiceSchema, completeServiceVisitSchema, serviceRequestSchema, serviceStatusSchema, serviceVisitSchema } from "@/validations/service";

export async function createServiceRequestAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("service.write");
    const parsed = serviceRequestSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const request = await createServiceRequest({
      projectId: parsed.data.projectId || undefined,
      clientId: parsed.data.clientId || undefined,
      clientNameManual: parsed.data.clientNameManual,
      issueDescription: parsed.data.issueDescription,
      urgency: parsed.data.urgency,
      scheduledAt: parsed.data.scheduledAt,
      userId: user.id
    });
    await writeActivity({
      entityType: "service_request",
      entityId: request.id,
      action: "created",
      description: "Service request created.",
      userId: user.id
    });
    revalidatePath("/service");
    revalidatePath("/dashboard");
    return { ok: true, data: request, message: "Service request created." };
  } catch (error) {
    return actionError(error);
  }
}

export async function assignServiceAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("service.write");
    const parsed = assignServiceSchema.parse(Object.fromEntries(formData));
    await assignServiceRequest({ ...parsed, assignedBy: user.id });
    await writeActivity({
      entityType: "service_request",
      entityId: parsed.serviceRequestId,
      action: "service_assigned",
      description: "Service request assigned.",
      userId: user.id,
      afterData: { assignedTo: parsed.assignedTo }
    });
    await createNotification({
      recipientId: parsed.assignedTo,
      type: "service_request_created",
      title: "Service request assigned",
      body: "A service request has been assigned to you.",
      linkHref: `/service/${parsed.serviceRequestId}`
    });
    revalidatePath("/service");
    revalidatePath(`/service/${parsed.serviceRequestId}`);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function createServiceVisitAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("service.write");
    const parsed = serviceVisitSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check visit fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const visit = await createServiceVisit({ ...parsed.data, assignedTo: parsed.data.assignedTo || undefined, userId: user.id });
    await writeActivity({
      entityType: "service_request",
      entityId: parsed.data.serviceRequestId,
      action: "service_visit_scheduled",
      description: `Service visit scheduled for ${parsed.data.scheduledDate}.`,
      userId: user.id
    });
    revalidatePath("/service");
    revalidatePath(`/service/${parsed.data.serviceRequestId}`);
    return { ok: true, data: visit };
  } catch (error) {
    return actionError(error);
  }
}

export async function completeServiceVisitAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("service.write");
    const parsed = completeServiceVisitSchema.parse(Object.fromEntries(formData));
    await completeServiceVisit({ ...parsed, userId: user.id });
    await writeActivity({
      entityType: "service_request",
      entityId: parsed.serviceRequestId,
      action: "service_visit_completed",
      description: "Service visit completed and next service due recalculated.",
      userId: user.id
    });
    revalidatePath("/service");
    revalidatePath(`/service/${parsed.serviceRequestId}`);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateServiceStatusAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("service.write");
    const parsed = serviceStatusSchema.parse(Object.fromEntries(formData));
    await updateServiceStatus({ ...parsed, userId: user.id });
    await writeActivity({
      entityType: "service_request",
      entityId: parsed.serviceRequestId,
      action: "status_changed",
      description: `Service status changed to ${parsed.status}.`,
      userId: user.id
    });
    revalidatePath("/service");
    revalidatePath(`/service/${parsed.serviceRequestId}`);
    return { ok: true, message: "Service status updated." };
  } catch (error) {
    return actionError(error);
  }
}

export async function assignServiceSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await assignServiceAction(formData));
}

export async function completeServiceVisitSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await completeServiceVisitAction(formData));
}

export async function updateServiceStatusSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await updateServiceStatusAction(formData));
}
