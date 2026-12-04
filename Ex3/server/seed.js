/**
 * Seed script — Exercise 1.2
 *
 * Standalone idempotent seed using async/await (zero callbacks).
 * Connects via connectDB(), inserts 5 sample reels if the collection is empty,
 * then cleanly closes mongoose.connection.
 */

import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Reel } from './models/Reel.js';

const SAMPLE_REELS = [
  {
    title: 'Morning city timelapse',
    author: 'Nguyen Van A',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    audioTrack: 'Lo-fi Chill',
    caption: 'Early morning skyline over the river.',
    endorsements: 0,
  },
  {
    title: 'Coffee roasting close-up',
    author: 'Tran Thi B',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    audioTrack: 'Cafe Ambience',
    caption: 'Freshly roasted beans, slow motion.',
    endorsements: 0,
  },
  {
    title: 'Skate park tricks',
    author: 'Le Van C',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    audioTrack: 'Urban Beat',
    caption: 'Weekend session at the downtown skate park.',
    endorsements: 0,
  },
  {
    title: 'Studio recording session',
    author: 'Pham Thi D',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    audioTrack: 'Studio Session',
    caption: 'Tracking vocals for the new single.',
    endorsements: 0,
  },
  {
    title: 'Mountain trail hike',
    author: 'Hoang Van E',
    videoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    audioTrack: 'Nature Sounds',
    caption: 'Summit view at sunrise.',
    endorsements: 0,
  },
];

async function runSeed() {
  await connectDB();

  const existingCount = await Reel.countDocuments();
  if (existingCount > 0) {
    console.log('[seed] Collection already populated. Skipping insert.');
  } else {
    await Reel.insertMany(SAMPLE_REELS);
    console.log(`[seed] Inserted ${SAMPLE_REELS.length} sample reels.`);
  }

  await mongoose.connection.close();
  console.log('[seed] MongoDB connection closed.');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('[seed] Fatal seed error:', err.message);
  process.exit(1);
});
