"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { FiUsers } from "react-icons/fi";
import type { AppDispatch, RootState } from "@/src/state/redux/store";
import type { Message } from "@/src/types/chat";
import { chatApi, useGetConversationsQuery } from "@/src/state/redux/api/chat";
import { getSocket } from "@/src/lib/socket";
import { formatMessageTime } from "@/src/utils/chat";
import ProfileAvatar from "../ProfileAvatar";
import CreateGroupModal from "./CreateGroupModal";
import PresenceDot from "./PresenceDot";
import UserSearch from "./UserSearch";
import { DEFAULT_AVATAR } from "@/src/utils/avatar";
import GroupAvatar from "../GroupAvatar";
export default function ConversationList() {
  const { conversationId: activeId } = useParams<{ conversationId?: string }>();
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const dispatch = useDispatch<AppDispatch>();
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const {
    data: conversations = [],
    isLoading,
    isError,
  } = useGetConversationsQuery();

  useEffect(() => {
    const socket = getSocket();
    const refresh = (message: Message) => {
      if (message.conversationId === activeId) return;
      dispatch(chatApi.util.invalidateTags(["Conversation"]));
    };
    socket.on("message:new", refresh);
    return () => {
      socket.off("message:new", refresh);
    };
  }, [dispatch, activeId]);

  return (
    <aside
      className={`${
        activeId ? "hidden lg:flex" : "flex"
      } min-h-0 min-w-0 flex-col border-r border-border bg-card`}
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h1 className="text-sm font-semibold text-foreground">Messages</h1>
        <button
          type="button"
          aria-label="Start a new group"
          onClick={() => setIsCreatingGroup(true)}
          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted hover:text-primary"
        >
          <FiUsers size={14} />
          New group
        </button>
      </div>
      <UserSearch />

      {isLoading && (
        <p className="px-4 py-6 text-sm text-muted">Loading conversations...</p>
      )}
      {isError && (
        <p className="px-4 py-6 text-sm text-muted">
          Could not load conversations.
        </p>
      )}
      {!isLoading && !isError && conversations.length === 0 && (
        <p className="px-4 py-6 text-sm text-muted">No conversations yet.</p>
      )}

      <ul className="min-h-0 w-full flex-1 overflow-y-auto">
        {conversations.map((conversation) => {
          const isGroup = conversation.type === "GROUP";
          const other = isGroup
            ? undefined
            : conversation.participants.find(
                (participant) => participant.id !== userId,
              );
          if (!isGroup && !other) return null;

          const title = isGroup
            ? (conversation.name ?? "Group chat")
            : (other?.username ?? "");
          const avatarSrc = isGroup ? conversation.avatarUrl : other?.avatarUrl;
          const lastMessage = conversation.lastMessage;
          const lastSender =
            isGroup && lastMessage
              ? conversation.participants.find(
                  (participant) => participant.id === lastMessage.senderId,
                )
              : undefined;
          const senderPrefix = lastSender
            ? `${lastSender.id === userId ? "You" : lastSender.username}: `
            : "";
          const preview = lastMessage
            ? `${senderPrefix}${lastMessage.content || "Photo"}`
            : "No messages yet";

          return (
            <li key={conversation.id}>
              <Link
                href={`/messages/${conversation.id}`}
                className={`flex w-full items-center gap-3 border-b border-border px-4 py-3 hover:bg-background ${
                  conversation.id === activeId ? "bg-background" : ""
                }`}
              >
                {isGroup ? (
                  <GroupAvatar
                    src={conversation.avatarUrl}
                    name={conversation.name}
                    alt={title}
                    size={40}
                  />
                ) : (
                  <ProfileAvatar
                    src={avatarSrc ?? DEFAULT_AVATAR}
                    alt={title}
                    size={40}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-sm font-medium text-foreground/90">
                      {title}
                      {other && (
                        <PresenceDot
                          userId={other.id}
                          initialOnline={other.isOnline}
                        />
                      )}
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {formatMessageTime(conversation.updatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-xs ${
                        conversation.unreadCount > 0
                          ? "font-bold text-foreground"
                          : "text-muted"
                      }`}
                    >
                      {preview}
                    </p>
                    {conversation.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-foreground">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {isCreatingGroup && (
        <CreateGroupModal onClose={() => setIsCreatingGroup(false)} />
      )}
    </aside>
  );
}
