import mongoose from 'mongoose';

/**
 * Allowed room IDs — strictly scoped to these two.
 */
export const ALLOWED_ROOMS = ['appeal-hub', 'hhnky-tactical'];

/**
 * Message schema for chat messages.
 * Normalized structure with compound index for efficient history queries.
 */
const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      enum: ALLOWED_ROOMS,
      required: true,
      index: true,
    },
    senderUid: {
      type: String,
      required: true,
      trim: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['reviewer', 'community', 'moderator'],
      default: 'community',
    },
    evidenceRef: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

/**
 * Compound index for efficient room-scoped history fetch (createdAt ascending).
 */
messageSchema.index({ roomId: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
