"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { updateInquiryStage } from "@/repositories/inquiries";
import { restoreProject } from "@/repositories/projects";
import { writeActivity } from "@/repositories/activity";

export async function restoreInquiryAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("archive.write");
    const inquiryId = String(formData.get("inquiryId"));
    await updateInquiryStage(inquiryId, "new_inquiry", user.id);
    await writeActivity({ entityType: "inquiry", entityId: inquiryId, action: "restored", description: "Inquiry restored to New Inquiry.", userId: user.id });
    revalidatePath("/archive");
    revalidatePath("/sales");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function restoreProjectAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("archive.write");
    const projectId = String(formData.get("projectId"));
    await restoreProject(projectId, user.id);
    await writeActivity({ entityType: "project", entityId: projectId, action: "restored", description: "Project restored to active operations.", userId: user.id });
    revalidatePath("/archive");
    revalidatePath("/operations");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function restoreInquirySubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await restoreInquiryAction(formData));
}

export async function restoreProjectSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await restoreProjectAction(formData));
}
