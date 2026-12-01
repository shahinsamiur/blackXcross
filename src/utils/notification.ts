import type { NotificationItem } from "@/src/types/notification";

const BASE_PATH_BY_REFERENCE: Record<string, string> = {
  USER: "/members",
  CASE: "/cases",
  GROUP: "/groups",
  CONVERSATION: "/messages",
};

export const getNotificationHref = ({
  referenceType,
  referenceId,
}: NotificationItem): string => {
  const basePath = referenceType
    ? BASE_PATH_BY_REFERENCE[referenceType]
    : undefined;
  return basePath && referenceId
    ? `${basePath}/${referenceId}`
    : "/notifications";
};

export const formatRelativeTime = (isoDate: string): string => {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000),
  );
  if (seconds < 60) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} d ago`;

  return new Date(isoDate).toLocaleDateString();
};