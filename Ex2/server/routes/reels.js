/**
 * Reels routes — Exercise 1.2
 *
 * Express 5 REST API with atomic $inc concurrency protection.
 * Zero Mongoose callbacks — all operations use async/await.
 */

import { Router } from 'express';
import mongoose from 'mongoose';
import { Reel } from '../models/Reel.js';

const reelsRouter = Router();

/**
 * GET /api/v2/reels — all reels sorted by createdAt descending.
 */
reelsRouter.get('/api/v2/reels', async (req, res, next) => {
  try {
    const reels = await Reel.find().sort({ createdAt: -1 }).lean();
    res.json(reels);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/v2/reels — create a new reel, return 201.
 */
reelsRouter.post('/api/v2/reels', async (req, res, next) => {
  try {
    const created = await Reel.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/v2/reels/:id/endorse — atomically increment endorsements by 1.
 */
reelsRouter.patch('/api/v2/reels/:id/endorse', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid reel id format.' });
    }

    const updated = await Reel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default reelsRouter;
