import { useEffect } from "react";
import { io } from "socket.io-client";
import { getApiOrigin, getToken } from "@pithii/shared";

export function useEventSocket(
  eventId: string | undefined,
  handlers: { onNewPhoto?: (payload: unknown) => void; onTimelineUpdate?: (payload: unknown) => void },
) {
  useEffect(() => {
    if (!eventId) return;
    const token = getToken();
    const socket = io(getApiOrigin(), {
      transports: ["websocket", "polling"],
      auth: token ? { token } : {},
    });
    socket.emit("join-event", eventId);
    if (handlers.onNewPhoto) socket.on("new-photo", handlers.onNewPhoto);
    if (handlers.onTimelineUpdate) socket.on("timeline-update", handlers.onTimelineUpdate);
    return () => {
      socket.disconnect();
    };
  }, [eventId, handlers.onNewPhoto, handlers.onTimelineUpdate]);
}
