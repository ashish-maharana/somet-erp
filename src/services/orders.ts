import { writeActivity } from "@/repositories/activity";
import { createNotificationsForRecipients, listActiveRecipientIdsByRoleKeys } from "@/repositories/notifications";
import { confirmInquiryOrderAtomic } from "@/repositories/projects";

export function generateNextOrderCode(latestCode: string | null) {
  const numeric = latestCode?.match(/^SL(\d+)$/)?.[1];
  const next = numeric ? Number(numeric) + 1 : 1;
  return `SL${String(next).padStart(5, "0")}`;
}

export async function confirmInquiryOrder(input: { inquiryId: string; userId: string }) {
  const { orderCode, projectId } = await confirmInquiryOrderAtomic({
    inquiryId: input.inquiryId,
    userId: input.userId
  });
  await writeActivity({
    entityType: "project",
    entityId: projectId,
    action: "order_confirmed",
    description: `Order ${orderCode} confirmed and operations workflow initialized.`,
    userId: input.userId,
    afterData: { orderCode }
  });
  const recipients = (await listActiveRecipientIdsByRoleKeys(["admin", "sales"])).filter((id) => id !== input.userId);
  await createNotificationsForRecipients({
    recipientIds: recipients,
    type: "order_confirmed",
    title: `Order ${orderCode} confirmed`,
    body: "A new operations workflow has been created.",
    linkHref: `/operations/${projectId}`
  });

  return { orderCode, projectId };
}
