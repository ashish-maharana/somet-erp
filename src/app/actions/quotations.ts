"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { createQuotation, updateQuotationStatus } from "@/repositories/quotations";
import { updateInquiryStage } from "@/repositories/inquiries";
import { writeActivity } from "@/repositories/activity";
import { createQuotationSchema, quotationStatusSchema } from "@/validations/quotations";

export async function createQuotationAction(_: ActionResponse, formData: FormData): Promise<ActionResponse<{ id: string; revision: number }>> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = createQuotationSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { ok: false, error: "Check quotation fields.", fieldErrors: parsed.error.flatten().fieldErrors };
    const quotation = await createQuotation({ ...parsed.data, userId: user.id });
    await updateInquiryStage(parsed.data.inquiryId, parsed.data.status === "approved" ? "quotation_stage" : "quotation_stage", user.id);
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.data.inquiryId,
      action: "quotation_created",
      description: `Quotation revision ${quotation.revision} created.`,
      userId: user.id,
      afterData: quotation
    });
    revalidatePath(`/sales/${parsed.data.inquiryId}`);
    revalidatePath("/sales");
    return { ok: true, data: quotation, message: "Quotation created." };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateQuotationStatusAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("sales.write");
    const parsed = quotationStatusSchema.parse(Object.fromEntries(formData));
    await updateQuotationStatus({ quotationId: parsed.quotationId, status: parsed.status, userId: user.id });
    await writeActivity({
      entityType: "inquiry",
      entityId: parsed.inquiryId,
      action: "quotation_status_changed",
      description: `Quotation status changed to ${parsed.status}.`,
      userId: user.id
    });
    revalidatePath(`/sales/${parsed.inquiryId}`);
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function updateQuotationStatusSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await updateQuotationStatusAction(formData));
}
