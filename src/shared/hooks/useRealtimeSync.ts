import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";
import { getOpenConflicts, SyncConflictDTO } from "src/features/sync/api/SyncService";
import { useSyncConflictsStore } from "src/features/sync/store/useSyncConflictsStore";

interface SyncInvalidatePayload {
  resource: string;
  method: string;
  keys: string[][];
  timestamp: number;
}

interface SyncConflictDetectedPayload {
  conflicts: SyncConflictDTO[];
  timestamp: number;
}

interface SyncConflictResolvedPayload {
  conflictId: string;
  entityType: string;
  entityId: string;
  resolution: string;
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

    getOpenConflicts()
      .then((res) => {
        const list = res.data?.conflicts ?? [];
        if (list.length > 0) {
          useSyncConflictsStore.getState().setConflicts(list);
        }
      })
      .catch(() => {
        // Silent ignore when conflicts endpoint is unreachable
      });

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

    socket.on("sync:conflict:detected", (payload: SyncConflictDetectedPayload) => {
      if (Array.isArray(payload?.conflicts) && payload.conflicts.length > 0) {
        useSyncConflictsStore.getState().upsertConflicts(payload.conflicts);
      }
    });

    socket.on("sync:conflict:resolved", (payload: SyncConflictResolvedPayload) => {
      if (payload?.conflictId) {
        useSyncConflictsStore.getState().removeConflict(payload.conflictId);
        queryClient.invalidateQueries();
      }
    });

    return () => {
      socket.off("sync:invalidate");
      socket.off("sync:conflict:detected");
      socket.off("sync:conflict:resolved");
      socket.disconnect();
    };
  }, [userId, queryClient]);
}
