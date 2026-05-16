import { getRepositoryClient, throwIfError } from "@/repositories/base";
import { toPageResult, type PageResult } from "@/lib/pagination";
import type { NotificationItem } from "@/types/erp";

export async function createNotification(input: {
  recipientId: string;
  type: string;
  title: string;
  body?: string;
  linkHref?: string;
}) {
  if (!input.recipientId) throw new Error("Notification recipient is required.");
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_notifications").insert({
    recipient_id: input.recipientId,
    type: input.type,
    title: input.title,
    body: input.body ?? null,
    link_href: input.linkHref ?? null
  });
  throwIfError(error);
}

export async function createNotificationsForRecipients(input: {
  recipientIds: string[];
  type: string;
  title: string;
  body?: string;
  linkHref?: string;
}) {
  const recipientIds = Array.from(new Set(input.recipientIds.filter(Boolean)));
  if (recipientIds.length === 0) return;
  const supabase = getRepositoryClient();
  const { error } = await supabase.from("erp_notifications").insert(
    recipientIds.map((recipientId) => ({
      recipient_id: recipientId,
      type: input.type,
      title: input.title,
      body: input.body ?? null,
      link_href: input.linkHref ?? null
    }))
  );
  throwIfError(error);
}

export async function listActiveRecipientIdsByRoleKeys(roleKeys: string[]) {
  const uniqueKeys = Array.from(new Set(roleKeys));
  if (uniqueKeys.length === 0) return [];
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_user_roles")
    .select("user_id, erp_roles!inner(key), erp_profiles!inner(is_active)")
    .in("erp_roles.key", uniqueKeys)
    .eq("erp_profiles.is_active", true)
    .returns<{ user_id: string; erp_roles: { key: string } | null; erp_profiles: { is_active: boolean } | null }[]>();
  throwIfError(error);
  return Array.from(new Set((data ?? []).map((row) => row.user_id)));
}

export async function listNotifications(userId: string) {
  const supabase = getRepositoryClient();
  const { data, error } = await supabase
    .from("erp_notifications")
    .select("id, type, title, body, link_href, is_read, created_at")
    .eq("recipient_id", userId)
    .order("created_at", { ascending: false })
    .limit(50)
    .returns<
      {
        id: string;
        type: string;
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
      type: row.type,
      title: row.title,
      body: row.body,
      linkHref: row.link_href,
      isRead: row.is_read,
      createdAt: row.created_at
    })
  );
}

export async function listNotificationsPage(params: { userId: string; page: number; pageSize: number; unreadOnly?: boolean }): Promise<PageResult<NotificationItem>> {
  const supabase = getRepositoryClient();
  const from = (params.page - 1) * params.pageSize;
  const to = from + params.pageSize - 1;
  let query = supabase
    .from("erp_notifications")
    .select("id, type, title, body, link_href, is_read, created_at", { count: "exact" })
    .eq("recipient_id", params.userId)
    .order("created_at", { ascending: false })
    .range(from, to);
  if (params.unreadOnly) query = query.eq("is_read", false);
  const { data, error, count } = await query.returns<
    {
      id: string;
      type: string;
      title: string;
      body: string | null;
      link_href: string | null;
      is_read: boolean;
      created_at: string;
    }[]
  >();
  throwIfError(error);
  const items = (data ?? []).map(
    (row): NotificationItem => ({
      id: row.id,
      type: row.type,
      title: row.title,
      body: row.body,
      linkHref: row.link_href,
      isRead: row.is_read,
      createdAt: row.created_at
    })
  );
  return toPageResult(items, params.page, params.pageSize, count ?? 0);
}

export async function countUnreadNotifications(userId: string) {
  const supabase = getRepositoryClient();
  const { count, error } = await supabase
    .from("erp_notifications")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .eq("is_read", false);
  throwIfError(error);
  return count ?? 0;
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
