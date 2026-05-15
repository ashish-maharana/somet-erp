"use server";

import { revalidatePath } from "next/cache";
import { actionError, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { createSiteVisit, updateSiteVisit } from "@/repositories/visits";
import { writeActivity } from "@/repositories/activity";
import { siteVisitSchema, updateSiteVisitSchema } from "@/validations/visits";

export async function createSiteVisitAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("visits.write");
    const parsed = siteVisitSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const visit = await createSiteVisit({
      projectId: parsed.data.projectId,
      supervisorId: parsed.data.supervisorId || undefined,
      visitDate: parsed.data.visitDate,
      visitTime: parsed.data.visitTime,
      visitType: parsed.data.visitType,
      activities: parsed.data.activities?.split(",").map((item) => item.trim()).filter(Boolean),
      notes: parsed.data.notes,
      userId: user.id
    });
    await writeActivity({
      entityType: "site_visit",
      entityId: visit.id,
      action: "created",
      description: "Site visit logged.",
      userId: user.id
    });
    revalidatePath("/visits");
    return { ok: true, data: visit, message: "Visit created." };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateSiteVisitAction(_: ActionResponse, formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("visits.write");
    const parsed = updateSiteVisitSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check visit fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    await updateSiteVisit({
      visitId: parsed.data.visitId,
      visitDate: parsed.data.visitDate,
      visitTime: parsed.data.visitTime,
      visitType: parsed.data.visitType,
      activities: parsed.data.activities?.split(",").map((item) => item.trim()).filter(Boolean),
      notes: parsed.data.notes
    });
    await writeActivity({
      entityType: "site_visit",
      entityId: parsed.data.visitId,
      action: "updated",
      description: "Site visit updated.",
      userId: user.id
    });
    revalidatePath("/visits");
    revalidatePath(`/visits/${parsed.data.visitId}`);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
