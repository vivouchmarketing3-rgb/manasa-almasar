"use client";

import { useState, useTransition } from "react";
import { markReadAction, markAllReadAction } from "@/features/notifications/actions";
import type { NotificationRow } from "@/lib/data/notification-queries";

export function NotificationBell({
  notifications,
  unreadCount,
}: {
  notifications: NotificationRow[];
  unreadCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(notifications);
  const [count, setCount] = useState(unreadCount);
  const [, startTransition] = useTransition();

  function markOneRead(id: string) {
    setRows((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setCount((c) => Math.max(0, c - 1));
    startTransition(async () => {
      await markReadAction(id);
    });
  }

  function markAllRead() {
    setRows((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setCount(0);
    startTransition(async () => {
      await markAllReadAction();
    });
  }

  return (
    <div className="relative" dir="rtl">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative text-lg text-brand-navy/70 hover:text-brand-blue"
        aria-label="الإشعارات"
      >
        🔔
        {count > 0 && (
          <span className="absolute -left-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] text-white">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-0 top-8 z-10 w-72 rounded-xl2 border border-brand-blue-light bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-bold text-brand-navy">الإشعارات</span>
            {count > 0 && (
              <button onClick={markAllRead} className="text-xs text-brand-blue underline">
                تحديد الكل كمقروء
              </button>
            )}
          </div>
          <ul className="flex max-h-80 flex-col gap-1 overflow-y-auto">
            {rows.map((n) => (
              <li
                key={n.id}
                onClick={() => !n.isRead && markOneRead(n.id)}
                className={
                  "cursor-pointer rounded-lg p-2 text-sm " +
                  (n.isRead ? "text-brand-navy/60" : "bg-brand-blue-lighter text-brand-navy")
                }
              >
                <p className="font-medium">{n.title}</p>
                {n.body && <p className="text-xs text-brand-navy/60">{n.body}</p>}
              </li>
            ))}
            {rows.length === 0 && (
              <li className="p-4 text-center text-sm text-brand-navy/50">لا توجد إشعارات</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
