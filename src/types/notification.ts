export type NotificationKind =
  | "FOLLOW"
  | "COMMENT"
  | "REPLY"
  | "UPVOTE"
  | "MESSAGE"
  | "GROUP_ACTIVITY"
  | "CASE_SUBMITTED"
  | "CASE_APPROVED"
  | "CASE_REJECTED";

export interface NotificationActor {
  id: string;
  name: string;
  username: string | null;
  avatar: string | null;
}

export interface NotificationItem {
  id: string;
  type: NotificationKind;
  title: string;
  message: string | null;
  referenceId: string | null;
  referenceType: string | null;
  isRead: boolean;
  createdAt: string;
  actor: NotificationActor | null;
}