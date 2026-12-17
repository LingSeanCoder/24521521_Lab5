import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TelemetryReel',
      required: true,
    },
    voterHash: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

/**
 * The concurrency guard for endorsements. One voter can sign one reel exactly
 * once; a second insert raises MongoDB duplicate key error E11000, which the
 * route translates into HTTP 409 instead of incrementing the counter again.
 */
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);

export default AppealSignature;
