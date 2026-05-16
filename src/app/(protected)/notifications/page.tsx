import { NotificationsPageClient } from "@/modules/notifications/notifications-page-client";
import { requirePermission } from "@/server/auth";

export default async function NotificationsPage() {
  await requirePermission("notifications.read");
  return <NotificationsPageClient />;
}
