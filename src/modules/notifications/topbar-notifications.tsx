"use client";

import Link from "next/link";
import { Bell, BriefcaseBusiness, Clock3, LifeBuoy, MapPinned, UserCog } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNotifications } from "@/modules/notifications/notifications-provider";

function eventIcon(type: string) {
  if (type.includes("order")) return { Icon: BriefcaseBusiness, tone: "text-emerald-600 dark:text-emerald-400" };
  if (type.includes("service")) return { Icon: LifeBuoy, tone: "text-sky-600 dark:text-sky-400" };
  if (type.includes("visit")) return { Icon: MapPinned, tone: "text-amber-600 dark:text-amber-400" };
  if (type.includes("supervisor") || type.includes("workflow")) return { Icon: UserCog, tone: "text-violet-600 dark:text-violet-400" };
  return { Icon: Clock3, tone: "text-zinc-600 dark:text-zinc-400" };
}

export function TopbarNotifications() {
  const { notifications, unreadCount, ensureLoaded, markRead, loading } = useNotifications();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const panelId = useId();
  const items = useMemo(() => notifications.slice(0, 12), [notifications]);

  useEffect(() => {
    if (!open) return;
    void ensureLoaded();
  }, [ensureLoaded, open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  useEffect(() => {
    if (wasOpenRef.current && !open) triggerRef.current?.focus();
    wasOpenRef.current = open;
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex size-10 items-center justify-center rounded-lg text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        title="Notifications"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={panelId}
      >
        <Bell size={18} />
        {unreadCount > 0 ? (
          <span className="absolute right-1 top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>
      {open ? (
        <div
          id={panelId}
          ref={panelRef}
          tabIndex={-1}
          role="menu"
          className="absolute right-0 z-40 mt-2 w-[360px] rounded-xl border border-zinc-200 bg-white/95 p-2 shadow-[0_20px_45px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-950/95 dark:shadow-[0_20px_45px_rgba(0,0,0,0.45)]"
        >
          <div className="mb-2 flex items-center justify-between px-2 py-1">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Notifications</p>
            <Link href="/notifications" onClick={() => setOpen(false)} className="text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
              View all
            </Link>
          </div>
          <div className="max-h-[420px] space-y-1 overflow-y-auto">
            {items.length === 0 ? <p className="px-2 py-3 text-sm text-zinc-500 dark:text-zinc-400">No notifications yet.</p> : null}
            {items.map((item) => (
              <div key={item.id} className="rounded-lg border border-transparent p-2 transition hover:border-zinc-200 hover:bg-zinc-50 dark:hover:border-white/10 dark:hover:bg-white/[0.03]">
                <div className="flex items-start gap-2">
                  {(() => {
                    const { Icon, tone } = eventIcon(item.type);
                    return (
                      <span className={`mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 ${tone}`}>
                        <Icon size={14} />
                      </span>
                    );
                  })()}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{item.title}</p>
                    {item.body ? <p className="line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">{item.body}</p> : null}
                    <div className="mt-1 flex items-center gap-3 text-xs">
                      {item.linkHref ? (
                        <Link
                          href={item.linkHref}
                          onClick={async () => {
                            if (!item.isRead) await markRead(item.id);
                            setOpen(false);
                          }}
                          className="text-zinc-700 underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 dark:text-zinc-300 dark:decoration-zinc-700 dark:hover:text-zinc-100"
                        >
                          Open
                        </Link>
                      ) : null}
                      {!item.isRead ? (
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => void markRead(item.id)}
                          className="text-zinc-700 hover:text-zinc-900 disabled:opacity-60 dark:text-zinc-300 dark:hover:text-zinc-100"
                        >
                          Mark read
                        </button>
                      ) : (
                        <span className="text-zinc-500 dark:text-zinc-500">Read</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
