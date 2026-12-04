/**
 * Messages routes — Exercise 2.2
 *
 * Token-verified realtime chat endpoints. The server trusts req.user
 * (set by verifyFirebaseToken) and never client-supplied UIDs.
 */

import { Router } from 'express';
import { Message } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';

const messagesRouter = Router();

/**
 * GET /api/v2/messages/:roomId — recent messages sorted ascending.
 */
messagesRouter.get(
  '/api/v2/messages/:roomId',
  verifyFirebaseToken,
  async (req, res, next) => {
    try {
      const messages = await Message.find({ roomId: req.params.roomId })
        .sort({ createdAt: 1 })
        .lean();
      res.json(messages);
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/v2/messages — create a message for the authenticated user.
 */
messagesRouter.post(
  '/api/v2/messages',
  verifyFirebaseToken,
  async (req, res, next) => {
    try {
      const { roomId, text } = req.body;

      if (!roomId || typeof roomId !== 'string' || !roomId.trim()) {
        return res.status(400).json({ error: 'roomId is required.' });
      }
      if (!text || typeof text !== 'string' || !text.trim()) {
        return res.status(400).json({ error: 'text is required.' });
      }

      const created = await Message.create({
        roomId: roomId.trim(),
        text: text.trim(),
        senderUid: req.user.uid,
        senderName: req.user.name,
        role: req.user.role,
      });

      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  }
);

export default messagesRouter;
