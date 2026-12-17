import { Router } from 'express';
import mongoose from 'mongoose';

import TelemetryReel, { PLAYER_TAGS, TOURNAMENT_STAGES } from '../models/TelemetryReel.js';
import AppealSignature from '../models/AppealSignature.js';

const router = Router();

function readVoterHash(req) {
  const fromBody = typeof req.body?.voterHash === 'string' ? req.body.voterHash : '';
  const fromHeader = req.get('x-voter-hash') ?? '';
  return (fromBody || fromHeader).trim();
}

/** GET /api/v2/reels — optional playerTag / tournamentStage filters, newest first. */
router.get('/', async (req, res, next) => {
  try {
    const { playerTag, tournamentStage } = req.query;
    const filter = {};

    if (playerTag && playerTag !== 'All') {
      if (!PLAYER_TAGS.includes(playerTag)) {
        return res.status(400).json({ error: `playerTag must be one of: ${PLAYER_TAGS.join(', ')}` });
      }
      filter.playerTag = playerTag;
    }

    if (tournamentStage && tournamentStage !== 'All') {
      if (!TOURNAMENT_STAGES.includes(tournamentStage)) {
        return res
          .status(400)
          .json({ error: `tournamentStage must be one of: ${TOURNAMENT_STAGES.join(', ')}` });
      }
      filter.tournamentStage = tournamentStage;
    }

    const reels = await TelemetryReel.find(filter).sort({ createdAt: -1 }).lean();
    return res.json(reels);
  } catch (error) {
    return next(error);
  }
});

/**
 * PATCH /api/v2/reels/:id/endorse
 * Signature insert first (unique index is the guard), atomic $inc second.
 * A duplicate signature is E11000 → 409 and never touches the counter.
 */
router.patch('/:id/endorse', async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid reel id' });
  }

  const voterHash = readVoterHash(req);
  if (!voterHash) {
    return res.status(400).json({ error: 'voterHash is required' });
  }

  let signature;

  try {
    signature = await AppealSignature.create({ reelId: id, voterHash });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: 'Duplicate endorsement detected', code: 'E11000' });
    }
    return next(error);
  }

  try {
    const updated = await TelemetryReel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      // The reel disappeared between insert and increment: do not keep an orphan signature.
      await AppealSignature.deleteOne({ _id: signature._id });
      return res.status(404).json({ error: 'Reel not found' });
    }

    return res.json(updated);
  } catch (error) {
    await AppealSignature.deleteOne({ _id: signature._id }).catch(() => {});
    return next(error);
  }
});

export default router;
