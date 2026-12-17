import mongoose from 'mongoose';
import { connectDB, disconnectDB } from './config/db.js';
import Message, { ALLOWED_ROOMS } from './models/Message.js';

/**
 * Initial messages for each room.
 * 4 messages per room = 8 total.
 */
const INITIAL_MESSAGES = {
  'appeal-hub': [
    {
      roomId: 'appeal-hub',
      senderUid: 'system-seed',
      senderName: 'System',
      role: 'moderator',
      evidenceRef: '',
      text: 'Welcome to the Community Appeal Hub (#JusticeForHimassTanVuu). All evidence verification discussion happens here.',
    },
    {
      roomId: 'appeal-hub',
      senderUid: 'system-seed',
      senderName: 'System',
      role: 'moderator',
      evidenceRef: 'clip-himass-grandfinals-r4',
      text: 'Key exhibit: clip-himass-grandfinals-r4 shows +42ms desync between official log and handcam POV. This is the core appeal evidence.',
    },
    {
      roomId: 'appeal-hub',
      senderUid: 'reviewer-01',
      senderName: 'Lead Reviewer',
      role: 'reviewer',
      evidenceRef: 'clip-tanvuu-playoffs-clutch',
      text: 'TanVuu clip-tanvuu-playoffs-clutch has +27ms delta — near 2-frame boundary. Flagged for detailed review.',
    },
    {
      roomId: 'appeal-hub',
      senderUid: 'community-01',
      senderName: 'Community Analyst',
      role: 'community',
      evidenceRef: 'clip-himass-group-r99',
      text: 'Himass R-99 recoil 3.87° in Group Stage matches published weapon tables exactly. No anomaly detected.',
    },
  ],
  'hhnky-tactical': [
    {
      roomId: 'hhnky-tactical',
      senderUid: 'system-seed',
      senderName: 'System',
      role: 'moderator',
      evidenceRef: '',
      text: "Welcome to 'Hen Ho Nhung Khong Yeu' Tactical Room. Khiem & Huong Giang coordination only.",
    },
    {
      roomId: 'hhnky-tactical',
      senderUid: 'khiem',
      senderName: 'Khiem',
      role: 'reviewer',
      evidenceRef: '',
      text: 'Tactical update: Phase 1 complete. Moving to extraction point Alpha. Maintain radio silence.',
    },
    {
      roomId: 'hhnky-tactical',
      senderUid: 'huong-giang',
      senderName: 'Huong Giang',
      role: 'reviewer',
      evidenceRef: '',
      text: 'Copy Khiem. Overwatch positioned at Grid 4. Awaiting go-code. ETA 3 minutes.',
    },
    {
      roomId: 'hhnky-tactical',
      senderUid: 'khiem',
      senderName: 'Khiem',
      role: 'reviewer',
      evidenceRef: '',
      text: 'Confirmed. Go-code transmitted. Execute on my mark. Stand by.',
    },
  ],
};

/**
 * Idempotent seed: inserts messages only if collection is empty.
 */
export async function seedMessages() {
  await Message.init(); // ensure indexes

  const count = await Message.countDocuments();
  if (count > 0) {
    console.log(`[seed] Collection already has ${count} messages — skipping seed`);
    return { inserted: 0, total: count };
  }

  const allMessages = [...INITIAL_MESSAGES['appeal-hub'], ...INITIAL_MESSAGES['hhnky-tactical']];
  const inserted = await Message.insertMany(allMessages);

  console.log(`[seed] Inserted ${inserted.length} initial messages (${ALLOWED_ROOMS.length} rooms)`);
  return { inserted: inserted.length, total: inserted.length };
}

/**
 * CLI entry point.
 */
const isDirectRun =
  Boolean(process.argv[1]) &&
  process.argv[1].endsWith('seed.js');

if (isDirectRun) {
  (async () => {
    try {
      await connectDB();
      const result = await seedMessages();
      console.log('[seed] Result:', result);
    } catch (error) {
      console.error('[seed] Failed:', error.message);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}
