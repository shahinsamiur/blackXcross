"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/src/state/redux/store";
import { disconnectSocket, getSocket } from "@/src/lib/socket";

const subscribeToConnection = (onChange: () => void) => {
  const socket = getSocket();
  socket.on("connect", onChange);
  socket.on("disconnect", onChange);
  return () => {
    socket.off("connect", onChange);
    socket.off("disconnect", onChange);
  };
};

const getConnectionSnapshot = () => getSocket().connected;
const getServerConnectionSnapshot = () => false;

export function useSocket() {
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const isSocketConnected = useSyncExternalStore(
    subscribeToConnection,
    getConnectionSnapshot,
    getServerConnectionSnapshot,
  );

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return;
    }
    getSocket().connect();
  }, [isAuthenticated]);

  return {
    socket: getSocket(),
    isConnected: isAuthenticated && isSocketConnected,
  };
}