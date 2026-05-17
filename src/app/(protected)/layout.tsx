import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { NotificationsProvider } from "@/modules/notifications/notifications-provider";
import { countUnreadNotifications } from "@/repositories/notifications";
import { requireUser } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const canReadNotifications = user.permissions.includes("notifications.read") || user.roles.includes("admin");
  let unreadCount = 0;
  if (canReadNotifications) {
    try {
      unreadCount = await countUnreadNotifications(user.id);
    } catch {
      unreadCount = 0;
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 md:flex">
      <Sidebar user={user} />
      <NotificationsProvider userId={user.id} initialNotifications={[]} initialUnreadCount={unreadCount}>
        <div className="min-w-0 flex-1">
          <Topbar user={user} />
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </div>
      </NotificationsProvider>
    </div>
  );
}
