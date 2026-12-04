/**
 * useRealtimeRoom — Exercise 2.1
 *
 * Leak-free Pusher subscription hook. Fixes the legacy Slide 16 WebSocket leak:
 * - The latest onMessage callback is stored in a ref so the effect dependency
 *   array can stay strictly [roomId] (no stale closures, no reconnect storms).
 * - Every subscription is fully torn down with channel.unbind_all(),
 *   client.unsubscribe(), and client.disconnect().
 * - Credentials come exclusively from import.meta.env.VITE_* — zero hardcoded
 *   secrets.
 */

import { useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

/**
 * Subscribe to live `chat-message` events for a room.
 *
 * @param {string} roomId
 * @param {(payload: Object) => void} onMessage
 */
export function useRealtimeRoom(roomId, onMessage) {
  const onMessageRef = useRef(onMessage);

  // Keep the ref current without adding onMessage to the effect deps.
  onMessageRef.current = onMessage;

  useEffect(() => {
    // Guard: nothing to subscribe to without a room or Pusher key.
    if (!roomId || !import.meta.env.VITE_PUSHER_KEY) {
      return undefined;
    }

    const client = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
      cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    });

    const channelName = `room-${roomId}`;
    const channel = client.subscribe(channelName);

    channel.bind('chat-message', (payload) => {
      onMessageRef.current?.(payload);
    });

    return () => {
      channel.unbind_all();
      client.unsubscribe(channelName);
      client.disconnect();
    };
    // Strict constraint: dependency array MUST be [roomId] only.
  }, [roomId]);
}
