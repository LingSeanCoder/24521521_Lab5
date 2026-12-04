/**
 * Message schema — Exercise 2.2
 *
 * Normalized, validated realtime chat message.
 * timestamps: true adds createdAt / updatedAt (used for ordering and UI).
 */

import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, trim: true, index: true },
    senderUid: { type: String, required: true, trim: true },
    senderName: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['student', 'mentor', 'admin'],
      default: 'student',
    },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);
