"use client";

import { useUserPresence } from "@/src/hooks";

export default function PresenceDot({
  userId,
  initialOnline,
}: {
  userId: string;
  initialOnline: boolean;
}) {
  const isOnline = useUserPresence(userId, initialOnline);

  return (
    <span
      role="status"
      aria-label={isOnline ? "Online" : "Offline"}
      className={`inline-block h-2.5 w-2.5 rounded-full ${
        isOnline ? "bg-green-500" : "bg-muted"
      }`}
    />
  );
}