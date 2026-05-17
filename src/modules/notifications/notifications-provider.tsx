"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { listNotificationsAction, markAllNotificationsReadAction, markNotificationReadAction, unreadNotificationsCountAction } from "@/app/actions/notifications";
import { createSupabaseBrowserClient } from "@/server/supabase/browser";
import type { NotificationItem } from "@/types/erp";

type NotificationsContextValue = {
  notifications: NotificationItem[];
  unreadCount: number;
  ensureLoaded: () => Promise<void>;
  markRead: (notificationId: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  loading: boolean;
  error: string | null;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function mergeNotification(current: NotificationItem[], row: NotificationItem) {
  const existingIndex = current.findIndex((item) => item.id === row.id);
  if (existingIndex === -1) return [row, ...current].slice(0, 50);
  const next = [...current];
  next[existingIndex] = row;
  return next.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

type NotificationRow = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link_href: string | null;
  is_read: boolean;
  created_at: string;
  recipient_id: string | null;
};

function toNotificationItem(row: NotificationRow): NotificationItem {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.body,
    linkHref: row.link_href,
    isRead: row.is_read,
    createdAt: row.created_at
  };
}

export function NotificationsProvider({
  userId,
  initialNotifications,
  initialUnreadCount,
  children
}: {
  userId: string;
  initialNotifications: NotificationItem[];
  initialUnreadCount: number;
  children: React.ReactNode;
}) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hasLoadedRef = useRef(initialNotifications.length > 0);
  const disconnectedRef = useRef(false);
  const lastSubscriptionStatus = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const [notificationsResult, unreadResult] = await Promise.all([listNotificationsAction(), unreadNotificationsCountAction()]);
    if (!notificationsResult.ok) {
      setError(notificationsResult.error);
      return;
    }
    if (!unreadResult.ok) {
      setError(unreadResult.error);
      return;
    }
    if (!notificationsResult.data || !unreadResult.data) return;
    hasLoadedRef.current = true;
    setNotifications(notificationsResult.data.notifications);
    setUnreadCount(unreadResult.data.count);
    setError(null);
  }, []);

  const ensureLoaded = useCallback(async () => {
    if (hasLoadedRef.current) return;
    await refresh();
  }, [refresh]);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "erp_notifications", filter: `recipient_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const next = toNotificationItem(payload.new as NotificationRow);
            setNotifications((prev) => mergeNotification(prev, next));
            if (!next.isRead) setUnreadCount((count) => count + 1);
          } else if (payload.eventType === "UPDATE" && payload.new) {
            const next = toNotificationItem(payload.new as NotificationRow);
            setNotifications((prev) => {
              const prevRow = prev.find((item) => item.id === next.id);
              if (prevRow && prevRow.isRead !== next.isRead) {
                setUnreadCount((count) => (next.isRead ? Math.max(0, count - 1) : count + 1));
              }
              return mergeNotification(prev, next);
            });
          } else if (payload.eventType === "DELETE" && payload.old) {
            const removed = payload.old as { id: string };
            setNotifications((prev) => {
              const target = prev.find((item) => item.id === removed.id);
              if (target && !target.isRead) setUnreadCount((count) => Math.max(0, count - 1));
              return prev.filter((item) => item.id !== removed.id);
            });
          }
        }
      )
      .subscribe((status) => {
        const previous = lastSubscriptionStatus.current;
        lastSubscriptionStatus.current = status;
        disconnectedRef.current = status !== "SUBSCRIBED";
        if (status === "SUBSCRIBED" && previous && previous !== "SUBSCRIBED") {
          void refresh();
        }
      });

    const poll = setInterval(() => {
    if (disconnectedRef.current && hasLoadedRef.current) void refresh();
    }, 12000);

    return () => {
      clearInterval(poll);
      void supabase.removeChannel(channel);
    };
  }, [refresh, userId]);

  const markRead = useCallback(async (notificationId: string) => {
    setLoading(true);
    setError(null);
    const changedRef = { changed: false };
    setNotifications((prev) =>
      prev.map((item) => {
        if (item.id !== notificationId) return item;
        if (item.isRead) return item;
        changedRef.changed = true;
        return { ...item, isRead: true };
      })
    );
    if (changedRef.changed) {
      setUnreadCount((count) => Math.max(0, count - 1));
    }

    const formData = new FormData();
    formData.set("notificationId", notificationId);
    const result = await markNotificationReadAction(formData);
    if (!result.ok) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === notificationId ? { ...item, isRead: false } : item))
      );
      if (changedRef.changed) {
        setUnreadCount((count) => count + 1);
      }
      setError(result.error);
    }
    setLoading(false);
    if (result.ok) setError(null);
  }, []);

  const markAllRead = useCallback(async () => {
    setLoading(true);
    setError(null);
    const snapshot = notifications;
    const snapshotCount = unreadCount;
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    const result = await markAllNotificationsReadAction();
    if (!result.ok) {
      setNotifications(snapshot);
      setUnreadCount(snapshotCount);
      setError(result.error);
    }
    setLoading(false);
  }, [notifications, unreadCount]);

  const value = useMemo(
    () => ({ notifications, unreadCount, ensureLoaded, markRead, markAllRead, loading, error }),
    [notifications, unreadCount, ensureLoaded, markRead, markAllRead, loading, error]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error("useNotifications must be used inside NotificationsProvider");
  return context;
}
