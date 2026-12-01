"use client";

import { useSocket } from "@/src/hooks";
import { useRealtimeBadges } from "@/src/hooks/useRealtimeBadges";

export default function SocketConnector() {
  useSocket();
  useRealtimeBadges();
  return null;
}