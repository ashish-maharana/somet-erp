"use server";

import { revalidatePath } from "next/cache";
import { actionError, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { markAllNotificationsRead, markNotificationRead } from "@/repositories/notifications";

export async function markNotificationReadAction(formData: FormData): Promise<ActionResponse> {
  try {
    const user = await requirePermission("notifications.read");
    const notificationId = String(formData.get("notificationId"));
    await markNotificationRead(notificationId, user.id);
    revalidatePath("/notifications");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}

export async function markAllNotificationsReadAction(): Promise<ActionResponse> {
  try {
    const user = await requirePermission("notifications.read");
    await markAllNotificationsRead(user.id);
    revalidatePath("/notifications");
    return { ok: true };
  } catch (error) {
    return actionError(error);
  }
}
