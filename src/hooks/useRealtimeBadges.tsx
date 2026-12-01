"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/src/state/redux/store";
import { api } from "@/src/state/redux/baseApi";
import { getSocket } from "@/src/lib/socket";

export function useRealtimeBadges() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const socket = getSocket();
    const refreshNotifications = () => {
      dispatch(api.util.invalidateTags(["Notification"]));
    };
    const refreshConversations = () => {
      dispatch(api.util.invalidateTags(["Conversation"]));
    };

    socket.on("notification:new", refreshNotifications);
    socket.on("message:new", refreshConversations);
    socket.on("message:read", refreshConversations);

    return () => {
      socket.off("notification:new", refreshNotifications);
      socket.off("message:new", refreshConversations);
      socket.off("message:read", refreshConversations);
    };
  }, [dispatch]);
}