import 'dotenv/config';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import TelemetryReel, { CASE_DATE } from './models/TelemetryReel.js';
import AppealSignature from './models/AppealSignature.js';
import { connectDB, disconnectDB } from './config/db.js';
import { startInMemoryMongo, stopInMemoryMongo } from './config/demoDb.js';

/**
 * Grounded case data for the Sept 23, 2026 ruling. Academic reconstruction:
 * six handcam exhibits covering both players across all three stages.
 */
export const SEED_REELS = [
  {
    title: 'Ring 4 Freeze Frame — 42ms Desync in the Ban Exhibit',
    playerTag: 'Himass',
    tournamentStage: 'Grand Finals',
    videoUrl: `/videos/reel-01.mp4`,
    timelineNote:
      'The Sept 23 ruling cites this frame. The handcam clock and the observer client disagree by +42ms — exactly the offset the appeal says manufactured the flagged recoil pattern.',
    telemetry: { fps: 241.2, verticalRecoilDeg: 2.16, syncOffsetMs: 42 },
    endorsements: 342,
  },
  {
    title: 'Ban Sheet Replay — Recoil Reset at Frame 1180',
    playerTag: 'TanVuu',
    tournamentStage: 'Grand Finals',
    videoUrl: `/videos/reel-02.mp4`,
    timelineNote:
      'A frame-by-frame audit of the exhibit shows stock reset timing; no macro signature repeats across 240 consecutive frames on the ban sheet build.',
    telemetry: { fps: 240, verticalRecoilDeg: 3.41, syncOffsetMs: -12 },
    endorsements: 128,
  },
  {
    title: 'Grand Final Qualifier — 0.4° Recoil Drift at 240fps',
    playerTag: 'Himass',
    tournamentStage: 'Playoffs',
    videoUrl: `/videos/reel-03.mp4`,
    timelineNote:
      'Vertical drift never exceeds 0.42° across the clip — inside the stock envelope recorded by the tournament client on the same patch.',
    telemetry: { fps: 239.4, verticalRecoilDeg: 0.42, syncOffsetMs: 12 },
    endorsements: 214,
  },
  {
    title: 'Clutch 1v2 — Handcam vs Observer Sync Audit',
    playerTag: 'TanVuu',
    tournamentStage: 'Playoffs',
    videoUrl: `/videos/reel-04.mp4`,
    timelineNote:
      'The observer feed lags the handcam by 27ms on the same frame index. The appeal argues the lag — not the player — produced the pattern quoted in the ruling.',
    telemetry: { fps: 238.8, verticalRecoilDeg: 2.94, syncOffsetMs: 27 },
    endorsements: 96,
  },
  {
    title: 'R99 Vertical Pull — Frames 1180–1240',
    playerTag: 'Himass',
    tournamentStage: 'Group Stage',
    videoUrl: `/videos/reel-05.mp4`,
    timelineNote:
      'Recoil climbs 3.87° over 60 frames at 240fps, matching the published weapon table for the Sept 23, 2026 build used in the lobby.',
    telemetry: { fps: 240, verticalRecoilDeg: 3.87, syncOffsetMs: -18 },
    endorsements: 61,
  },
  {
    title: 'Drop Zone Clear — Flatline Compensation Pass',
    playerTag: 'TanVuu',
    tournamentStage: 'Group Stage',
    videoUrl: `/videos/reel-06.mp4`,
    timelineNote:
      'Baseline clip used to calibrate the HUD: flat recoil compensation, 6ms handcam lead, no anomaly flagged by either client.',
    telemetry: { fps: 240, verticalRecoilDeg: 1.08, syncOffsetMs: -6 },
    endorsements: 73,
  },
];

/**
 * Idempotent seed: upsert on the reel title so `npm run seed` can run any
 * number of times without duplicating documents or resetting endorsements.
 */
export async function seedReels() {
  await TelemetryReel.init();
  await AppealSignature.init();

  const seededAt = Date.parse('2026-09-23T09:00:00.000Z');
  let inserted = 0;

  for (const [index, reel] of SEED_REELS.entries()) {
    const createdAt = new Date(seededAt - index * 7 * 60 * 1000);

    const result = await TelemetryReel.updateOne(
      { title: reel.title },
      {
        $setOnInsert: {
          ...reel,
          caseDate: CASE_DATE,
          createdAt,
          updatedAt: createdAt,
        },
      },
      { upsert: true, timestamps: false, runValidators: true },
    );

    if (result.upsertedCount === 1) inserted += 1;
  }

  const total = await TelemetryReel.countDocuments();
  return { inserted, total };
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  (async () => {
    try {
      if (!process.env.MONGODB_URI) {
        console.warn('[seed] MONGODB_URI missing — seeding a throwaway in-memory MongoDB');
        await startInMemoryMongo();
      }
      await connectDB();
      const { inserted, total } = await seedReels();
      console.log(`[seed] ${inserted} reel(s) inserted, ${total} total`);
    } catch (error) {
      console.error('[seed] failed:', error.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
      await stopInMemoryMongo();
    }
  })();
}
