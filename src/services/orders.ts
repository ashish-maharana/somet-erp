import { writeActivity } from "@/repositories/activity";
import { getInquiryForOrder, updateInquiryStage } from "@/repositories/inquiries";
import { createNotification } from "@/repositories/notifications";
import { createOrderProject, getLatestOrderCode, initializeProjectWorkflow } from "@/repositories/projects";

export function generateNextOrderCode(latestCode: string | null) {
  const numeric = latestCode?.match(/^SL(\d+)$/)?.[1];
  const next = numeric ? Number(numeric) + 1 : 1;
  return `SL${String(next).padStart(5, "0")}`;
}

export async function confirmInquiryOrder(input: { inquiryId: string; userId: string }) {
  const inquiry = await getInquiryForOrder(input.inquiryId);
  if (inquiry.stage === "lost" || inquiry.stage === "archived") {
    throw new Error("Lost or archived inquiries cannot be confirmed as orders.");
  }

  const orderCode = generateNextOrderCode(await getLatestOrderCode());
  const { projectId } = await createOrderProject({
    inquiryId: inquiry.id,
    clientId: inquiry.client_id,
    orderCode,
    userId: input.userId
  });

  await initializeProjectWorkflow(projectId);
  await updateInquiryStage(inquiry.id, "order_confirmed", input.userId);
  await writeActivity({
    entityType: "project",
    entityId: projectId,
    action: "order_confirmed",
    description: `Order ${orderCode} confirmed and operations workflow initialized.`,
    userId: input.userId,
    afterData: { orderCode }
  });
  await createNotification({
    type: "order_confirmed",
    title: `Order ${orderCode} confirmed`,
    body: "A new operations workflow has been created.",
    linkHref: `/operations/${projectId}`
  });

  return { orderCode, projectId };
}
