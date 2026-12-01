"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/src/lib/socket";
import type { TypingPayload } from "@/src/types/chat";

export function useTypingIndicator(conversationId: string) {
  const [typingUserIds, setTypingUserIds] = useState<string[]>([]);

  useEffect(() => {
    const socket = getSocket();

    const handleStart = (payload: TypingPayload) => {
      if (payload.conversationId !== conversationId) return;
      setTypingUserIds((prev) =>
        prev.includes(payload.userId) ? prev : [...prev, payload.userId],
      );
    };

    const handleStop = (payload: TypingPayload) => {
      if (payload.conversationId !== conversationId) return;
      setTypingUserIds((prev) => prev.filter((id) => id !== payload.userId));
    };

    socket.on("typing:start", handleStart);
    socket.on("typing:stop", handleStop);

    return () => {
      socket.off("typing:start", handleStart);
      socket.off("typing:stop", handleStop);
      setTypingUserIds([]);
    };
  }, [conversationId]);

  return typingUserIds;
}