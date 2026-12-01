"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/src/state/redux/store";
import {
  chatApi,
  useGetConversationsQuery,
} from "@/src/state/redux/api/chat";
import { getSocket } from "@/src/lib/socket";
import { formatMessageTime } from "@/src/utils/chat";
import ProfileAvatar from "../ProfileAvatar";
import PresenceDot from "./PresenceDot";
import UserSearch from "./UserSearch";
import { DEFAULT_AVATAR } from "@/src/utils/avatar";

export default function ConversationList() {
  const { conversationId: activeId } = useParams<{ conversationId?: string }>();
  const userId = useSelector((state: RootState) => state.auth.user?.id);
  const dispatch = useDispatch<AppDispatch>();
  const {
    data: conversations = [],
    isLoading,
    isError,
  } = useGetConversationsQuery();

  useEffect(() => {
    const socket = getSocket();
    const refresh = () => {
      dispatch(chatApi.util.invalidateTags(["Conversation"]));
    };
    socket.on("message:new", refresh);
    return () => {
      socket.off("message:new", refresh);
    };
  }, [dispatch]);

  return (
    <aside
      className={`${
        activeId ? "hidden lg:flex" : "flex"
      } min-h-0 min-w-0 flex-col border-r border-border bg-card`}
    >
      <div className="border-b border-border px-4 py-3">
        <h1 className="text-sm font-semibold text-foreground">Messages</h1>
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
          const other = conversation.participants.find(
            (participant) => participant.id !== userId,
          );
          if (!other) return null;

          return (
            <li key={conversation.id}>
              <Link
                href={`/messages/${conversation.id}`}
                className={`flex w-full items-center gap-3 border-b border-border px-4 py-3 hover:bg-background ${
                  conversation.id === activeId ? "bg-background" : ""
                }`}
              >
                <ProfileAvatar
                  src={other.avatarUrl ?? DEFAULT_AVATAR}
                  alt={other.username}
                  size={40}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-sm font-medium text-foreground/90">
                      {other.username}
                      <PresenceDot
                        userId={other.id}
                        initialOnline={other.isOnline}
                      />
                    </span>
                    <span className="shrink-0 text-xs text-muted">
                      {formatMessageTime(conversation.updatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-muted">
                      {conversation.lastMessage
                        ? conversation.lastMessage.content || "Photo"
                        : "No messages yet"}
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
    </aside>
  );
}