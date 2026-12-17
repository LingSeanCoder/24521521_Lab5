/**
 * Offline mirror of the seeded API documents. Used when the Express API is
 * unreachable so the capstone demo never depends on a running server.
 * Shape matches the Mongoose TelemetryReel schema exactly.
 */
export const FALLBACK_REELS = [
  {
    _id: '66f1a1b2c3d4e5f601234501',
    title: 'Ring 4 Freeze Frame — 42ms Desync in the Ban Exhibit',
    playerTag: 'Himass',
    tournamentStage: 'Grand Finals',
    videoUrl: '/videos/reel-01.mp4',
    timelineNote:
      'The Sept 23 ruling cites this frame. The handcam clock and the observer client disagree by +42ms — exactly the offset the appeal says manufactured the flagged recoil pattern.',
    caseDate: '2026-09-23',
    telemetry: { fps: 241.2, verticalRecoilDeg: 2.16, syncOffsetMs: 42 },
    endorsements: 342,
    createdAt: '2026-09-23T09:00:00.000Z',
    updatedAt: '2026-09-23T09:00:00.000Z',
  },
  {
    _id: '66f1a1b2c3d4e5f601234502',
    title: 'Ban Sheet Replay — Recoil Reset at Frame 1180',
    playerTag: 'TanVuu',
    tournamentStage: 'Grand Finals',
    videoUrl: '/videos/reel-02.mp4',
    timelineNote:
      'A frame-by-frame audit of the exhibit shows stock reset timing; no macro signature repeats across 240 consecutive frames on the ban sheet build.',
    caseDate: '2026-09-23',
    telemetry: { fps: 240, verticalRecoilDeg: 3.41, syncOffsetMs: -12 },
    endorsements: 128,
    createdAt: '2026-09-23T08:53:00.000Z',
    updatedAt: '2026-09-23T08:53:00.000Z',
  },
  {
    _id: '66f1a1b2c3d4e5f601234503',
    title: 'Grand Final Qualifier — 0.4° Recoil Drift at 240fps',
    playerTag: 'Himass',
    tournamentStage: 'Playoffs',
    videoUrl: '/videos/reel-03.mp4',
    timelineNote:
      'Vertical drift never exceeds 0.42° across the clip — inside the stock envelope recorded by the tournament client on the same patch.',
    caseDate: '2026-09-23',
    telemetry: { fps: 239.4, verticalRecoilDeg: 0.42, syncOffsetMs: 12 },
    endorsements: 214,
    createdAt: '2026-09-23T08:46:00.000Z',
    updatedAt: '2026-09-23T08:46:00.000Z',
  },
  {
    _id: '66f1a1b2c3d4e5f601234504',
    title: 'Clutch 1v2 — Handcam vs Observer Sync Audit',
    playerTag: 'TanVuu',
    tournamentStage: 'Playoffs',
    videoUrl: '/videos/reel-04.mp4',
    timelineNote:
      'The observer feed lags the handcam by 27ms on the same frame index. The appeal argues the lag — not the player — produced the pattern quoted in the ruling.',
    caseDate: '2026-09-23',
    telemetry: { fps: 238.8, verticalRecoilDeg: 2.94, syncOffsetMs: 27 },
    endorsements: 96,
    createdAt: '2026-09-23T08:39:00.000Z',
    updatedAt: '2026-09-23T08:39:00.000Z',
  },
  {
    _id: '66f1a1b2c3d4e5f601234505',
    title: 'R99 Vertical Pull — Frames 1180–1240',
    playerTag: 'Himass',
    tournamentStage: 'Group Stage',
    videoUrl: '/videos/reel-05.mp4',
    timelineNote:
      'Recoil climbs 3.87° over 60 frames at 240fps, matching the published weapon table for the Sept 23, 2026 build used in the lobby.',
    caseDate: '2026-09-23',
    telemetry: { fps: 240, verticalRecoilDeg: 3.87, syncOffsetMs: -18 },
    endorsements: 61,
    createdAt: '2026-09-23T08:32:00.000Z',
    updatedAt: '2026-09-23T08:32:00.000Z',
  },
  {
    _id: '66f1a1b2c3d4e5f601234506',
    title: 'Drop Zone Clear — Flatline Compensation Pass',
    playerTag: 'TanVuu',
    tournamentStage: 'Group Stage',
    videoUrl:
      '/videos/reel-06.mp4',
    timelineNote:
      'Baseline clip used to calibrate the HUD: flat recoil compensation, 6ms handcam lead, no anomaly flagged by either client.',
    caseDate: '2026-09-23',
    telemetry: { fps: 240, verticalRecoilDeg: 1.08, syncOffsetMs: -6 },
    endorsements: 73,
    createdAt: '2026-09-23T08:25:00.000Z',
    updatedAt: '2026-09-23T08:25:00.000Z',
  },
];
