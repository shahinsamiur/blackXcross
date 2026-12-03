"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/src/state/redux/store";
import { api } from "@/src/state/redux/baseApi";
import { getSocket } from "@/src/lib/socket";
import type { Message } from "@/src/types/chat";

export function useRealtimeBadges() {
  const dispatch = useDispatch<AppDispatch>();
  const { conversationId: activeId } = useParams<{ conversationId?: string }>();

  useEffect(() => {
    const socket = getSocket();
    const refreshNotifications = () => {
      dispatch(api.util.invalidateTags(["Notification"]));
    };
    const refreshConversations = () => {
      dispatch(api.util.invalidateTags(["Conversation"]));
    };
    const handleNewMessage = (message: Message) => {
      if (message.conversationId === activeId) return;
      refreshConversations();
    };

    socket.on("notification:new", refreshNotifications);
    socket.on("message:new", handleNewMessage);
    socket.on("message:read", refreshConversations);
    socket.on("conversation:updated", refreshConversations);
    socket.on("conversation:removed", refreshConversations);

    return () => {
      socket.off("notification:new", refreshNotifications);
      socket.off("message:new", handleNewMessage);
      socket.off("message:read", refreshConversations);
      socket.off("conversation:updated", refreshConversations);
      socket.off("conversation:removed", refreshConversations);
    };
  }, [dispatch, activeId]);
}
