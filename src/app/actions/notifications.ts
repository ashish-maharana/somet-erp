"use server";

import { revalidatePath } from "next/cache";
import { actionError, assertActionSuccess, type ActionResponse } from "@/server/action-response";
import { requirePermission } from "@/server/auth";
import { countUnreadNotifications, listNotifications, markAllNotificationsRead, markNotificationRead } from "@/repositories/notifications";
import type { NotificationItem } from "@/types/erp";

export async function listNotificationsAction(): Promise<ActionResponse<{ notifications: NotificationItem[] }>> {
  try {
    const user = await requirePermission("notifications.read");
    const notifications = await listNotifications(user.id);
    return { ok: true, data: { notifications } };
  } catch (error) {
    return actionError(error);
  }
}

export async function unreadNotificationsCountAction(): Promise<ActionResponse<{ count: number }>> {
  try {
    const user = await requirePermission("notifications.read");
    const count = await countUnreadNotifications(user.id);
    return { ok: true, data: { count } };
  } catch (error) {
    return actionError(error);
  }
}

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

export async function markNotificationReadSubmit(formData: FormData): Promise<void> {
  assertActionSuccess(await markNotificationReadAction(formData));
}

export async function markAllNotificationsReadSubmit(): Promise<void> {
  assertActionSuccess(await markAllNotificationsReadAction());
}
