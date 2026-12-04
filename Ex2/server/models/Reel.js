/**
 * Reel schema — Exercise 1.2
 *
 * Strict numeric schema for counters: endorsements is Number (default 0, min 0),
 * explicitly replacing the legacy likes: String attribute.
 * timestamps: true adds createdAt and updatedAt automatically.
 */

import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true, trim: true },
    audioTrack: { type: String, default: 'Original Audio', trim: true },
    caption: { type: String, default: '', trim: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

/**
 * Reel model. Zero legacy async callbacks — all operations use async/await.
 */
export const Reel = mongoose.model('Reel', reelSchema);
