/**
 * MongoDB Change Stream broadcaster — Exercise 2.2
 *
 * Watches Message inserts and broadcasts each document via Pusher to
 * `room-${doc.roomId}` on the `chat-message` event. Emits a stable
 * `_id` string so React can key list items safely.
 *
 * Requires MongoDB Replica Set; a clear diagnostic is logged on error
 * instead of crashing the Node process.
 */

import { Message } from './models/Message.js';
import { pusher } from './config/pusher.js';

/**
 * Start watching Message inserts.
 * @returns {import('mongoose').ChangeStream} the change stream (for shutdown).
 */
export function startMessageChangeStream() {
  const messageStream = Message.watch([
    { $match: { operationType: 'insert' } },
  ]);

  messageStream.on('change', async (change) => {
    const doc = change.fullDocument;
    if (!doc) return;

    try {
      await pusher.trigger(`room-${doc.roomId}`, 'chat-message', {
        _id: doc._id.toString(),
        roomId: doc.roomId,
        text: doc.text,
        senderUid: doc.senderUid,
        senderName: doc.senderName,
        role: doc.role,
        createdAt: doc.createdAt,
      });
    } catch (err) {
      console.error('[changeStream] Pusher broadcast failed:', err.message);
    }
  });

  messageStream.on('error', (err) => {
    console.warn(
      '[changeStream] Change Stream error (MongoDB Replica Set required):',
      err.message
    );
  });

  console.log('[changeStream] Watching Message inserts.');
  return messageStream;
}
