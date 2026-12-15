import type { NotificationItem } from "./notification";

export type ParticipantRole = "MEMBER" | "ADMIN";

export type ConversationType = "DIRECT" | "GROUP";

export interface ChatUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  isOnline: boolean;
  role: ParticipantRole;
}

export type MessageType = "TEXT" | "IMAGE" | "DOCUMENT" | "VIDEO" | "CASE_LINK";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: MessageType;
  attachmentUrl: string | null;
  createdAt: string;
  readAt: string | null;
  status?: "sending";
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  avatarUrl: string | null;
  onlyAdminsCanAddMembers: boolean;
  isPrivate: boolean;
  participants: ChatUser[];
  lastMessage: Message | null;
  unreadCount: number;
  updatedAt: string;
}

export interface CommunityGroup {
  id: string;
  name: string;
  avatarUrl: string | null;
  isPrivate: boolean;
  memberCount: number;
  isMember: boolean;
}

export interface Contact {
  id: string;
  username: string;
  avatarUrl: string | null;
  isOnline: boolean;
  conversationId: string | null;
}


export interface CreateConversationArgs {
  participantId: string;
}

export interface CreateGroupArgs {
  name: string;
  memberIds: string[];
  isPrivate: boolean;
  avatar?: File;
}

export interface UpdateGroupArgs {
  conversationId: string;
  name?: string;
  onlyAdminsCanAddMembers?: boolean;
  isPrivate?: boolean;
  avatar?: File;
}

export interface AddGroupMembersArgs {
  conversationId: string;
  memberIds: string[];
}

export interface GroupMemberArgs {
  conversationId: string;
  userId: string;
}

export interface UpdateMemberRoleArgs extends GroupMemberArgs {
  role: ParticipantRole;
}

export interface SendMessageArgs {
  conversationId: string;
  content: string;
  image?: File;
}

export interface TypingPayload {
  conversationId: string;
  userId: string;
}

export interface ReadPayload {
  conversationId: string;
  messageId: string;
  readerId: string;
  readAt: string;
}

export interface PresencePayload {
  userId: string;
}

export interface ConversationEventPayload {
  conversationId: string;
}

export interface ServerToClientEvents {
  "message:new": (message: Message) => void;
  "message:read": (payload: ReadPayload) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
  "presence:online": (payload: PresencePayload) => void;
  "presence:offline": (payload: PresencePayload) => void;
  "notification:new": (notification: NotificationItem) => void;
  "conversation:updated": (payload: ConversationEventPayload) => void;
  "conversation:removed": (payload: ConversationEventPayload) => void;
}

export interface ClientToServerEvents {
  "typing:start": (payload: { conversationId: string }) => void;
  "typing:stop": (payload: { conversationId: string }) => void;
}

export interface ChatSearchUser {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
}