import Pusher from 'pusher';

let pusherClient = null;
let initWarningLogged = false;

/**
 * Get or create the Pusher server client.
 * Validates required env vars; returns null with a clear warning if missing (for non-realtime smoke tests).
 */
export function getPusherClient() {
  if (pusherClient) return pusherClient;

  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;

  if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET || !PUSHER_CLUSTER) {
    if (!initWarningLogged) {
      console.warn('[pusher] Missing PUSHER_* env vars — realtime broadcasts disabled. Set PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER in server/.env');
      initWarningLogged = true;
    }
    return null;
  }

  pusherClient = new Pusher({
    appId: PUSHER_APP_ID,
    key: PUSHER_KEY,
    secret: PUSHER_SECRET,
    cluster: PUSHER_CLUSTER,
    useTLS: true,
  });

  console.log('[pusher] client initialized');
  return pusherClient;
}

/**
 * Reset client (for testing / graceful shutdown).
 */
export function resetPusherClient() {
  pusherClient = null;
  initWarningLogged = false;
}
