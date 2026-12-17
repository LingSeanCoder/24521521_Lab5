import Message, { ALLOWED_ROOMS } from './models/Message.js';

/**
 * Start the scoped MongoDB Change Stream to broadcast new messages via Pusher.
 * Watches ONLY insert operations on allowed rooms.
 *
 * @param {Pusher|null} pusherClient - Configured Pusher server client (null = disabled)
 * @returns {ChangeStream|null} The change stream for graceful shutdown
 */
export function startScopedMessageStream(pusherClient) {
  if (!pusherClient) {
    console.warn('[changeStream] Pusher client not available — skipping Change Stream startup');
    return null;
  }

  // Pipeline: only 'insert' ops on allowed roomIds
  const pipeline = [
    {
      $match: {
        operationType: 'insert',
        'fullDocument.roomId': { $in: ALLOWED_ROOMS },
      },
    },
  ];

  const stream = Message.watch(pipeline, { fullDocument: 'updateLookup' });

  stream.on('change', async (change) => {
    try {
      const doc = change.fullDocument;
      if (!doc || !doc.roomId) return;

      const payload = {
        _id: doc._id.toString(),
        roomId: doc.roomId,
        senderUid: doc.senderUid,
        senderName: doc.senderName,
        role: doc.role,
        evidenceRef: doc.evidenceRef || '',
        text: doc.text,
        createdAt: doc.createdAt,
      };

      const channel = `room-${doc.roomId}`;
      await pusherClient.trigger(channel, 'chat-message', payload);
      console.log(`[changeStream] Broadcasted to ${channel}: ${doc._id}`);
    } catch (error) {
      console.error('[changeStream] Broadcast error:', error.message);
    }
  });

  stream.on('error', (error) => {
    // Common: local MongoDB not a Replica Set → Change Stream unsupported
    // Server stays alive; log diagnostic and continue
    if (error.message.includes('replica set') || error.message.includes('ReplicaSet')) {
      console.warn('[changeStream] MongoDB not a Replica Set — Change Streams require Replica Set (use MongoDB Atlas). Real-time broadcasts disabled.');
    } else {
      console.error('[changeStream] Error:', error.message);
    }
  });

  stream.on('close', () => {
    console.log('[changeStream] Closed');
  });

  console.log('[changeStream] Started — watching inserts on:', ALLOWED_ROOMS.join(', '));
  return stream;
}
