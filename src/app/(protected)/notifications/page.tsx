import { NotificationsPageClient } from "@/modules/notifications/notifications-page-client";
import { parsePageParams } from "@/lib/pagination";
import { countUnreadNotifications, listNotificationsPage } from "@/repositories/notifications";
import { requirePermission } from "@/server/auth";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ mode?: string; page?: string; pageSize?: string }> }) {
  const user = await requirePermission("notifications.read");
  const params = await searchParams;
  const paging = parsePageParams(params);
  const mode = params.mode === "unread" ? "unread" : "all";

  const [paged, unreadCount] = await Promise.all([
    listNotificationsPage({ userId: user.id, page: paging.page, pageSize: paging.pageSize, unreadOnly: mode === "unread" }),
    countUnreadNotifications(user.id)
  ]);

  return (
    <NotificationsPageClient
      items={paged.items}
      unreadCount={unreadCount}
      mode={mode}
      page={paged.page}
      pageSize={paged.pageSize}
      totalPages={paged.totalPages}
      totalCount={paged.totalCount}
      searchParams={params}
    />
  );
}
