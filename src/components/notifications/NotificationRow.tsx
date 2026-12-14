"use client";

import Link from "next/link";
import {
  FiBell,
  FiCheckCircle,
  FiFileText,
  FiMail,
  FiMessageCircle,
  FiThumbsUp,
  FiUserPlus,
  FiUsers,
  FiX,
  FiXCircle,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import ProfileAvatar from "@/src/components/ProfileAvatar";
import { resolveAvatar } from "@/src/utils/avatar";
import {
  formatRelativeTime,
  getNotificationHref,
} from "@/src/utils/notification";
import type {
  NotificationItem,
  NotificationKind,
} from "@/src/types/notification";

const ICON_BY_TYPE: Record<NotificationKind, IconType> = {
  FOLLOW: FiUserPlus,
  COMMENT: FiMessageCircle,
  REPLY: FiMessageCircle,
  UPVOTE: FiThumbsUp,
  MESSAGE: FiMail,
  GROUP_ACTIVITY: FiUsers,
  CASE_SUBMITTED: FiFileText,
  CASE_APPROVED: FiCheckCircle,
  CASE_REJECTED: FiXCircle,
};

const SYSTEM_NOTIFICATION_TYPES: NotificationKind[] = [
  "CASE_SUBMITTED",
  "CASE_APPROVED",
  "CASE_REJECTED",
];
export default function NotificationRow({
  notification,
  onOpen,
  onDelete,
}: {
  notification: NotificationItem;
  onOpen: (notification: NotificationItem) => void;
  onDelete?: (notification: NotificationItem) => void;
}) {
  const Icon = ICON_BY_TYPE[notification.type] ?? FiBell;
  const actorName =
    notification.actor?.name ||
    notification.actor?.username ||
    (SYSTEM_NOTIFICATION_TYPES.includes(notification.type)
      ? "BLACK×CROSS"
      : "Someone");

  return (
    <div
      className={`flex w-full items-start rounded-lg border bg-card ${
        notification.isRead
          ? "border-border"
          : "border-primary/40 ring-1 ring-primary/20"
      }`}
    >
      <Link
        href={getNotificationHref(notification)}
        onClick={() => onOpen(notification)}
        className="flex min-w-0 flex-1 items-start gap-3 p-4 text-left"
      >
        <ProfileAvatar
          src={resolveAvatar(notification.actor?.avatar)}
          alt={actorName}
          size={36}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-sm leading-snug text-foreground/90">
            <span className="font-semibold">{actorName}</span>{" "}
            {notification.title}
          </p>
          {notification.message && (
            <p className="truncate text-xs text-muted">
              {notification.message}
            </p>
          )}
          <span className="flex items-center gap-1 text-xs text-muted">
            <Icon size={12} />
            {formatRelativeTime(notification.createdAt)}
          </span>
        </div>
        {!notification.isRead && (
          <span
            aria-label="Unread"
            className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
          />
        )}
      </Link>
      {onDelete && (
        <button
          type="button"
          aria-label="Delete notification"
          onClick={() => onDelete(notification)}
          className="cursor-pointer p-4 text-muted hover:text-primary"
        >
          <FiX size={16} />
        </button>
      )}
    </div>
  );
}