"use server";

import { revalidatePath } from "next/cache";
import { actionError, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { completeFollowup, createFollowup, createInquiry, updateInquiry, updateInquiryStage } from "@/repositories/inquiries";
import { writeActivity } from "@/repositories/activity";
import { confirmInquiryOrder } from "@/services/orders";
import { completeFollowupSchema, confirmOrderSchema, createInquirySchema, followupSchema, inquiryStageSchema, updateInquirySchema } from "@/validations/inquiries";

export async function createInquiryAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = createInquirySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const inquiry = await createInquiry({ ...parsed.data, createdBy: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: inquiry.id,
      action: "created",
      description: `Inquiry created for ${parsed.data.clientName}.`,
      userId: user.id
    });
    revalidatePath("/sales");
    revalidatePath("/dashboard");
    return { ok: true, data: inquiry, message: "Inquiry created." };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateInquiryStageAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = inquiryStageSchema.parse(Object.fromEntries(formData));
    await updateInquiryStage(parsed.inquiryId, parsed.stage, user.id);
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.inquiryId,
      action: "stage_changed",
      description: `Inquiry moved to ${parsed.stage}.`,
      userId: user.id
    });
    revalidatePath("/sales");
    return { ok: true, message: "Stage updated." };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateInquiryAction(_: ActionResponse, formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = updateInquirySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    await updateInquiry({ ...parsed.data, updatedBy: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.data.inquiryId,
      action: "updated",
      description: "Inquiry details updated.",
      userId: user.id
    });
    revalidatePath("/sales");
    revalidatePath(`/sales/${parsed.data.inquiryId}`);
    return { ok: true, message: "Inquiry updated." };
  } catch (error) {
    return actionError(error);
  }
}

export async function createFollowupAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = followupSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const followup = await createFollowup({ ...parsed.data, userId: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.data.inquiryId,
      action: "followup_created",
      description: `Follow-up added: ${parsed.data.notes}`,
      userId: user.id
    });
    revalidatePath(`/sales/${parsed.data.inquiryId}`);
    return { ok: true, data: followup, message: "Follow-up added." };
  } catch (error) {
    return actionError(error);
  }
}

export async function completeFollowupAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = completeFollowupSchema.parse(Object.fromEntries(formData));
    await completeFollowup({ ...parsed, userId: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.inquiryId,
      action: "followup_completed",
      description: "Follow-up completed.",
      userId: user.id
    });
    revalidatePath(`/sales/${parsed.inquiryId}`);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function confirmOrderAction(formData: FormData): Promise<ActionResponse<{ orderCode: string; projectId: string }>> {
  try {
    const user = await requirePermission("sales.confirm_order");
    const parsed = confirmOrderSchema.parse(Object.fromEntries(formData));
    const result = await confirmInquiryOrder({ inquiryId: parsed.inquiryId, userId: user.id });
    revalidatePath("/sales");
    revalidatePath("/operations");
    revalidatePath("/dashboard");
    return { ok: true, data: result, message: `Order ${result.orderCode} confirmed.` };
  } catch (error) {
    return actionError(error);
  }
}
