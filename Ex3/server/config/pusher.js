/**
 * Pusher server client — Exercise 2.2
 *
 * Singleton instance reading strictly from process.env. Zero hardcoded
 * credentials.
 */

import Pusher from 'pusher';

export const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS: true,
});
