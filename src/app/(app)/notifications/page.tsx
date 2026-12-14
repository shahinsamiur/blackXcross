"use client";

import { useState } from "react";
import { FiBell } from "react-icons/fi";
import NotificationRow from "@/src/components/notifications/NotificationRow";
import type { NotificationItem } from "@/src/types/notification";
import {
  useDeleteNotificationMutation,
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/src/state/redux/api/notifications";

const PAGE_SIZE = 20;

export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useGetNotificationsQuery({
    page,
    limit: PAGE_SIZE,
  });
  const { data: unread } = useGetUnreadCountQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead] = useMarkAllNotificationsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();

  const notifications = data?.items ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;
  const unreadCount = unread?.count ?? 0;

  const handleOpen = (notification: NotificationItem) => {
    if (!notification.isRead) markRead(notification.id);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FiBell size={18} className="text-muted" />
          <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
            Notifications
          </h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-foreground">
              {unreadCount}
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllRead()}
            className="cursor-pointer text-sm font-medium text-primary hover:underline"
          >
            Mark all as read
          </button>
        )}
      </div>

      {isLoading && (
        <p className="text-sm text-muted">Loading notifications...</p>
      )}
      {isError && (
        <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted">
          Could not load notifications.
        </p>
      )}
      {!isLoading && !isError && notifications.length === 0 && (
        <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted">
          You&apos;re all caught up.
        </p>
      )}

      {notifications.length > 0 && (
        <ul className="flex w-full flex-col gap-2">
          {notifications.map((notification) => (
            <li key={notification.id} className="w-full">
              <NotificationRow
                notification={notification}
                onOpen={handleOpen}
                onDelete={(item) => deleteNotification(item.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-border px-3 py-2 text-sm text-foreground/80 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-xs text-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-border px-3 py-2 text-sm text-foreground/80 hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
