"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { completeFollowup, createFollowup, createInquiry, updateInquiry, updateInquiryStage } from "@/repositories/inquiries";
import { writeActivity } from "@/repositories/activity";
import { confirmInquiryOrder } from "@/services/orders";
import { completeFollowupSchema, confirmOrderSchema, createInquirySchema, followupSchema, inquiryStageSchema, updateInquirySchema } from "@/validations/inquiries";
import { FOLLOWUP_TYPE_OPTIONS, INQUIRY_SOURCE_OPTIONS, PRODUCT_INTEREST_OPTIONS, QUOTATION_STATUS_OPTIONS } from "@/lib/form-options";
import { toOptionalCanonicalOption, normalizeFreeText } from "@/lib/normalize-option";

export async function createInquiryAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string }>> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = createInquirySchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check the form fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const productInterest = toOptionalCanonicalOption(parsed.data.productInterest, PRODUCT_INTEREST_OPTIONS);
    const source = toOptionalCanonicalOption(parsed.data.source, INQUIRY_SOURCE_OPTIONS);
    const productInterestOther = String(formData.get("productInterestOtherSelected") ?? "false") === "true";
    const sourceOther = String(formData.get("sourceOtherSelected") ?? "false") === "true";
    if (productInterestOther && !productInterest) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { productInterest: ["Enter product interest for Other."] } };
    }
    if (sourceOther && !source) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { source: ["Enter source for Other."] } };
    }

    const inquiry = await createInquiry({ ...parsed.data, productInterest, source, createdBy: user.id });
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
    revalidatePath(`/sales/${parsed.inquiryId}`);
    revalidatePath("/dashboard");
    if (parsed.stage === "lost" || parsed.stage === "archived" || parsed.stage === "new_inquiry") {
      revalidatePath("/archive");
    }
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
    const productInterest = toOptionalCanonicalOption(parsed.data.productInterest, PRODUCT_INTEREST_OPTIONS);
    const source = toOptionalCanonicalOption(parsed.data.source, INQUIRY_SOURCE_OPTIONS);
    const quotationStatus = toOptionalCanonicalOption(parsed.data.quotationStatus, QUOTATION_STATUS_OPTIONS);
    const productInterestOther = String(formData.get("productInterestOtherSelected") ?? "false") === "true";
    const sourceOther = String(formData.get("sourceOtherSelected") ?? "false") === "true";
    const quotationStatusOther = String(formData.get("quotationStatusOtherSelected") ?? "false") === "true";
    if (productInterestOther && !productInterest) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { productInterest: ["Enter product interest for Other."] } };
    }
    if (sourceOther && !source) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { source: ["Enter source for Other."] } };
    }
    if (quotationStatusOther && !quotationStatus) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { quotationStatus: ["Enter quotation status for Other."] } };
    }

    await updateInquiry({ ...parsed.data, productInterest, source, quotationStatus, updatedBy: user.id });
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
    const type = canonicalizeFollowupType(parsed.data.type);
    if (!type) {
      return { ok: false, error: "Check the form fields.", fieldErrors: { type: ["Follow-up type is required."] } };
    }
    const followup = await createFollowup({ ...parsed.data, type, userId: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.data.inquiryId,
      action: "followup_created",
      description: `Follow-up added: ${parsed.data.notes}`,
      userId: user.id
    });
    revalidatePath(`/sales/${parsed.data.inquiryId}`);
    revalidatePath("/sales");
    return { ok: true, data: followup, message: "Follow-up added." };
  } catch (error) {
    return actionError(error);
  }
}

function canonicalizeFollowupType(value: string | null | undefined) {
  const normalized = normalizeFreeText(value).toLowerCase().replace(/\s+/g, "_");
  if (!normalized) return "";
  const option = FOLLOWUP_TYPE_OPTIONS.find((item) => item.toLowerCase() === normalized);
  return option ?? normalized;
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
    revalidatePath("/sales");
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
    revalidatePath(`/sales/${parsed.inquiryId}`);
    revalidatePath("/operations");
    revalidatePath("/dashboard");
    return { ok: true, data: result, message: `Order ${result.orderCode} confirmed.` };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateInquiryStageSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await updateInquiryStageAction(formData));
}

export async function confirmOrderSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await confirmOrderAction(formData));
}

export async function completeFollowupSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await completeFollowupAction(formData));
}
