"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/src/lib/socket";
import type { PresencePayload } from "@/src/types/chat";

export function useUserPresence(userId: string, initialOnline: boolean) {
  const [isOnline, setIsOnline] = useState(initialOnline);

  useEffect(() => {
    const socket = getSocket();

    const handleOnline = (payload: PresencePayload) => {
      if (payload.userId === userId) setIsOnline(true);
    };
    const handleOffline = (payload: PresencePayload) => {
      if (payload.userId === userId) setIsOnline(false);
    };

    socket.on("presence:online", handleOnline);
    socket.on("presence:offline", handleOffline);

    return () => {
      socket.off("presence:online", handleOnline);
      socket.off("presence:offline", handleOffline);
    };
  }, [userId]);

  return isOnline;
}