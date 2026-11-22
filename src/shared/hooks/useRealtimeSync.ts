import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";

interface SyncInvalidatePayload {
  resource: string;
  method: string;
  keys: string[][];
  timestamp: number;
}

function getSocketBaseUrl(): string {
  const rawUrl: string = import.meta.env.VITE_API_URL || window.location.origin;
  return rawUrl.replace(/\/api\/?$/, "");
}

export function useRealtimeSync(userId?: string): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return undefined;

    const socketUrl = getSocketBaseUrl();
    const socket: Socket = io(socketUrl, {
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socket.on("sync:invalidate", (payload: SyncInvalidatePayload) => {
      if (Array.isArray(payload?.keys)) {
        for (const queryKey of payload.keys) {
          queryClient.invalidateQueries({ queryKey });
        }
      }
    });

    return () => {
      socket.off("sync:invalidate");
      socket.disconnect();
    };
  }, [userId, queryClient]);
}
