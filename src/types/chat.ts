import type { NotificationItem } from "./notification";
export interface ChatUser {
  id: string;
  username: string;
  avatarUrl: string | null;
  isOnline: boolean;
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
}

export interface Conversation {
  id: string;
  participants: ChatUser[];
  lastMessage: Message | null;
  unreadCount: number;
  updatedAt: string;
}

export interface CreateConversationArgs {
  participantId: string;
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

export interface ServerToClientEvents {
  "message:new": (message: Message) => void;
  "message:read": (payload: ReadPayload) => void;
  "typing:start": (payload: TypingPayload) => void;
  "typing:stop": (payload: TypingPayload) => void;
  "presence:online": (payload: PresencePayload) => void;
  "presence:offline": (payload: PresencePayload) => void;
  "notification:new": (notification: NotificationItem) => void;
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
