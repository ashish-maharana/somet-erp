import Link from "next/link";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notifications";
import { PageHeader } from "@/components/erp/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { listNotifications } from "@/repositories/notifications";
import { requirePermission } from "@/server/auth";

export default async function NotificationsPage() {
  const user = await requirePermission("notifications.read");
  const notifications = await listNotifications(user.id);

  async function markRead(formData: FormData) {
    "use server";
    await markNotificationReadAction(formData);
  }

  async function markAllRead() {
    "use server";
    await markAllNotificationsReadAction();
  }

  return (
    <main>
      <PageHeader title="Notifications" description="Event-based alerts for orders, stage changes, service due dates, assignments, and uploads." actions={<form action={markAllRead}><Button variant="secondary">Mark all read</Button></form>} />
      <div className="space-y-3 p-4 md:p-6">
        {notifications.length === 0 ? <EmptyState title="No notifications" description="New assignment, workflow, service, and upload events will appear here." /> : null}
        {notifications.map((notification) => (
          <Card key={notification.id} className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{notification.title}</p>
              {notification.body ? <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{notification.body}</p> : null}
              {notification.linkHref ? <Link href={notification.linkHref} className="mt-1 inline-block text-sm font-medium text-zinc-950 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:text-zinc-100 dark:decoration-zinc-700 dark:hover:text-zinc-300">Open record</Link> : null}
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">{new Date(notification.createdAt).toLocaleString()}</p>
            </div>
            {!notification.isRead ? (
              <form action={markRead}>
                <input type="hidden" name="notificationId" value={notification.id} />
                <Button variant="secondary">Mark read</Button>
              </form>
            ) : (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">Read</span>
            )}
          </Card>
        ))}
      </div>
    </main>
  );
}
