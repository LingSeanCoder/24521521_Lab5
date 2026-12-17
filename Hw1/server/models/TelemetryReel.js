import mongoose from 'mongoose';

export const PLAYER_TAGS = ['Himass', 'TanVuu'];
export const TOURNAMENT_STAGES = ['Group Stage', 'Playoffs', 'Grand Finals'];
export const CASE_DATE = '2026-09-23';

const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true, min: 0 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true },
  },
  { _id: false },
);

const telemetryReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    playerTag: { type: String, required: true, enum: PLAYER_TAGS, index: true },
    tournamentStage: {
      type: String,
      required: true,
      enum: TOURNAMENT_STAGES,
      index: true,
    },
    videoUrl: { type: String, required: true, trim: true },
    timelineNote: { type: String, required: true, trim: true, maxlength: 400 },
    caseDate: { type: String, default: CASE_DATE, index: true },
    telemetry: { type: telemetrySchema, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

const TelemetryReel = mongoose.model('TelemetryReel', telemetryReelSchema);

export default TelemetryReel;
