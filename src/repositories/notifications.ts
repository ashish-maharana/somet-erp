import { getRepositoryClient, throwIfError } from "@/repositories/base";
import type { NotificationItem } from "@/types/erp";

export async function createNotification(input: {
  recipientId?: string | null;
  type: string;
  title: string;
  body?: string;
  linkHref?: string;
}) {
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_notifications").insert({
    recipient_id: input.recipientId ?? null,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    link_href: input.linkHref ?? null
  });
  throwIfError(error);
}

export async function listNotifications(userId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_notifications")
    .select("id, title, body, link_href, is_read, created_at")
    .eq("recipient_id", userId)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<
      {
        id: string;
        title: string;
        body: string | null;
        link_href: string | null;
        is_read: boolean;
        created_at: string;
      }[]
    >();
  throwIfError(error);

  return (data ?? []).map(
    (row): NotificationItem => ({
      id: row.id,
      title: row.title,
      body: row.body,
      linkHref: row.link_href,
      isRead: row.is_read,
      createdAt: row.created_at
    })
  );
}

export async function markNotificationRead(notificationId: string, userId: string) {
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_notifications").update({ is_read: true }).eq("id", notificationId).eq("recipient_id", userId);
  throwIfError(error);
}

export async function markAllNotificationsRead(userId: string) {
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_notifications").update({ is_read: true }).eq("recipient_id", userId).eq("is_read", false);
  throwIfError(error);
}
