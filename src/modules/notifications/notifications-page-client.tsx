"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { markAllNotificationsReadAction, markNotificationReadAction } from "@/app/actions/notifications";
import { PageHeader } from "@/components/erp/page-header";
import { TablePagination } from "@/components/erp/table-pagination";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { NotificationItem } from "@/types/erp";

type FilterMode = "unread" | "all";

const dtf = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: true
});

function relativeGroup(dateISO: string) {
  const created = new Date(dateISO);
  const now = new Date();
  const startNow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const startCreated = Date.UTC(created.getUTCFullYear(), created.getUTCMonth(), created.getUTCDate());
  const daysDiff = Math.floor((startNow - startCreated) / 86400000);
  if (daysDiff <= 0) return "Today";
  if (daysDiff === 1) return "Yesterday";
  return "Earlier";
}

function formatTimestamp(dateISO: string) {
  return dtf.format(new Date(dateISO));
}

export function NotificationsPageClient({
  items,
  unreadCount,
  mode,
  page,
  pageSize,
  totalPages,
  totalCount,
  searchParams
}: {
  items: NotificationItem[];
  unreadCount: number;
  mode: FilterMode;
  page: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  searchParams: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const paramsRecord = useMemo(() => searchParams, [searchParams]);

  async function markAllRead() {
    setLoading(true);
    setError(null);
    const result = await markAllNotificationsReadAction();
    if (!result.ok) setError(result.error);
    setLoading(false);
    router.refresh();
  }

  async function markRead(notificationId: string) {
    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.set("notificationId", notificationId);
    const result = await markNotificationReadAction(formData);
    if (!result.ok) setError(result.error);
    setLoading(false);
    router.refresh();
  }

  const modeParams = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (!value || key === "mode") return;
    modeParams.set(key, value);
  });

  return (
    <main>
      <PageHeader
        title="Notifications"
        description="Event-based alerts for orders, stage changes, service due dates, assignments, and uploads."
        actions={
          <button
            type="button"
            disabled={loading || unreadCount === 0}
            onClick={() => void markAllRead()}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-900 transition-all duration-300 ease-out hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Mark all read
          </button>
        }
      />
      <div className="space-y-3 p-4 md:p-6">
        <div className="flex items-center gap-2">
          <Link
            href={`/notifications${modeParams.toString() ? `?${modeParams.toString()}` : ""}`}
            className={`inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm transition-all duration-300 ease-out ${mode === "all" ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
          >
            All
          </Link>
          <Link
            href={`/notifications?${new URLSearchParams({ ...Object.fromEntries(modeParams.entries()), mode: "unread" }).toString()}`}
            className={`inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm transition-all duration-300 ease-out ${mode === "unread" ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
          >
            Unread ({unreadCount})
          </Link>
        </div>
        {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
        {items.length === 0 ? <EmptyState title="No notifications" description="New assignment, workflow, service, and upload events will appear here." /> : null}

        <Card className="overflow-hidden">
          <div className="grid gap-3 p-3 md:hidden">
            {items.map((item) => (
              <div key={item.id} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{item.title}</p>
                {item.body ? <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{item.body}</p> : null}
                <p className="mt-1 text-xs text-zinc-500">{relativeGroup(item.createdAt)} - {formatTimestamp(item.createdAt)}</p>
                <div className="mt-2 flex items-center gap-3">
                  {item.linkHref ? <Link href={item.linkHref} className="text-sm font-medium underline underline-offset-4">Open</Link> : null}
                  {!item.isRead ? <button type="button" onClick={() => void markRead(item.id)} className="text-sm text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-100">Mark read</button> : <span className="text-xs text-zinc-500">Read</span>}
                </div>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="hidden w-full min-w-[820px] border-collapse text-sm md:table">
              <thead className="sticky top-0 bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Message</th>
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {items.map((item) => (
                  <tr key={item.id} className="bg-white transition-all duration-300 ease-out hover:bg-zinc-50/80 dark:bg-zinc-950/20 dark:hover:bg-zinc-900/60">
                    <td className="px-4 py-3 align-middle text-zinc-900 dark:text-zinc-100">{item.title}</td>
                    <td className="px-4 py-3 align-middle text-zinc-700 dark:text-zinc-300">{item.body ?? "-"}</td>
                    <td className="px-4 py-3 align-middle text-zinc-600 dark:text-zinc-400">
                      <p>{relativeGroup(item.createdAt)}</p>
                      <p className="text-xs">{formatTimestamp(item.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <span className={`inline-flex rounded-full border px-2 py-1 text-xs ${item.isRead ? "border-zinc-300 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400" : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"}`}>
                        {item.isRead ? "Read" : "Unread"}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-3">
                        {item.linkHref ? <Link href={item.linkHref} className="text-sm font-medium underline decoration-zinc-300 underline-offset-4 hover:text-zinc-700 dark:decoration-zinc-700 dark:hover:text-zinc-300">Open</Link> : null}
                        {!item.isRead ? (
                          <button type="button" onClick={() => void markRead(item.id)} disabled={loading} className="text-sm text-zinc-700 transition-all duration-300 ease-out hover:text-zinc-950 disabled:opacity-50 dark:text-zinc-300 dark:hover:text-zinc-100">
                            Mark read
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination pathname="/notifications" searchParams={paramsRecord} page={page} pageSize={pageSize} totalPages={totalPages} totalCount={totalCount} />
        </Card>
      </div>
    </main>
  );
}
