import { Router } from 'express';
import Message, { ALLOWED_ROOMS } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const router = Router();

/**
 * Protect ALL routes in this router with Firebase Bearer token verification.
 */
router.use(verifyFirebaseToken);

/**
 * GET /api/v2/messages/:roomId
 * Returns last 100 messages for the room, sorted by createdAt ascending.
 */
router.get('/:roomId', async (req, res, next) => {
  try {
    const { roomId } = req.params;

    if (!ALLOWED_ROOMS.includes(roomId)) {
      return res.status(400).json({ error: 'Invalid roomId' });
    }

    const messages = await Message.find({ roomId })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    res.json(messages);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/v2/messages
 * Creates a new message. senderUid and senderName derived STRICTLY from verified token.
 */
router.post('/', async (req, res, next) => {
  try {
    const { roomId, text, evidenceRef } = req.body;

    if (!ALLOWED_ROOMS.includes(roomId)) {
      return res.status(400).json({ error: 'Invalid roomId' });
    }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'text is required' });
    }

    if (text.length > 2000) {
      return res.status(400).json({ error: 'text exceeds 2000 characters' });
    }

    if (evidenceRef && evidenceRef.length > 120) {
      return res.status(400).json({ error: 'evidenceRef exceeds 120 characters' });
    }

    const message = await Message.create({
      roomId,
      senderUid: req.user.uid,
      senderName: req.user.name,
      role: req.user.role,
      evidenceRef: evidenceRef?.trim() || '',
      text: text.trim(),
    });

    res.status(201).json({
      _id: message._id.toString(),
      roomId: message.roomId,
      senderUid: message.senderUid,
      senderName: message.senderName,
      role: message.role,
      evidenceRef: message.evidenceRef,
      text: message.text,
      createdAt: message.createdAt,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
