import { useEffect, useRef, useState, useCallback } from 'react';
import Pusher from 'pusher-js';

/**
 * Hook guaranteeing EXACTLY 1 Pusher WebSocket connection across 20+ messages
 * and room switches without memory/socket leaks.
 *
 * Architecture:
 * - Client Lifecycle Effect ([] deps): Creates `new Pusher()` ONCE, binds connection state.
 * - Channel Subscription Effect ([roomId] deps): Subscribes/unsubscribes to room-${roomId}
 *   on the SAME singleton client — never creates new Pusher().
 */
export function useScopedPusherRoom(roomId, onMessage) {
  const clientRef = useRef(null);
  const channelRef = useRef(null);
  const onMessageRef = useRef(onMessage);
  const [connectionState, setConnectionState] = useState('unconfigured'); // 'unconfigured' | 'connecting' | 'connected' | 'disconnected' | 'failed'
  const [receivedEventCount, setReceivedEventCount] = useState(0);

  // Keep onMessageRef current to avoid stale closures in channel bind
  onMessageRef.current = onMessage;

  // ========================================================================
  // EFFECT 1: Client Lifecycle — runs ONCE on mount, cleans up on unmount ONLY
  // ========================================================================
  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER;

    if (!pusherKey || !pusherCluster) {
      setConnectionState('unconfigured');
      return;
    }

    setConnectionState('connecting');

    // Create Pusher client ONCE
    const client = new Pusher(pusherKey, {
      cluster: pusherCluster,
      // forceTLS: true, // default in v8
    });

    clientRef.current = client;

    // Connection state handlers
    client.connection.bind('connecting', () => setConnectionState('connecting'));
    client.connection.bind('connected', () => setConnectionState('connected'));
    client.connection.bind('disconnected', () => setConnectionState('disconnected'));
    client.connection.bind('failed', () => setConnectionState('failed'));
    client.connection.bind('state_change', ({ current }) => {
      if (['connected', 'disconnected', 'failed'].includes(current)) {
        setConnectionState(current);
      }
    });

    // Cleanup: disconnect the underlying WebSocket on unmount ONLY
    return () => {
      client.disconnect();
      clientRef.current = null;
      setConnectionState('unconfigured');
    };
  }, []); // Empty deps = run once

  // ========================================================================
  // EFFECT 2: Scoped Channel Subscription — runs when roomId or client changes
  // ========================================================================
  useEffect(() => {
    const client = clientRef.current;
    if (!client || !roomId) {
      // No client or no room — ensure any existing channel is cleaned up
      if (channelRef.current) {
        channelRef.current.unbind_all();
        client.unsubscribe(channelRef.current.name);
        channelRef.current = null;
      }
      return;
    }

    const channelName = `room-${roomId}`;

    // If already subscribed to this channel, do nothing
    if (channelRef.current?.name === channelName) return;

    // Clean up previous channel if exists
    if (channelRef.current) {
      channelRef.current.unbind_all();
      client.unsubscribe(channelRef.current.name);
    }

    // Subscribe to the new room channel on the SAME singleton client
    const channel = client.subscribe(channelName);
    channelRef.current = channel;

    // Bind chat-message event
    channel.bind('chat-message', (payload) => {
      setReceivedEventCount((c) => c + 1);
      onMessageRef.current?.(payload);
    });

    // Cleanup: unsubscribe channel (but keep the WebSocket alive!)
    return () => {
      if (channelRef.current) {
        channelRef.current.unbind_all();
        if (clientRef.current) {
          clientRef.current.unsubscribe(channelRef.current.name);
        }
        channelRef.current = null;
      }
    };
  }, [roomId]); // Re-run when roomId changes

  return {
    connectionState,
    receivedEventCount,
    activeChannel: channelRef.current?.name || null,
  };
}
