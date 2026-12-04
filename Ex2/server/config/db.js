/**
 * Database connection — Exercise 1.2
 *
 * Mongoose 8 connection with NO obsolete flags (useNewUrlParser,
 * useUnifiedTopology, useCreateIndex, useFindAndModify are removed in
 * Mongoose 6+ and must not be passed).
 */

import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose 8.
 * Exits the process cleanly on fatal connection failure.
 * @returns {Promise<void>}
 */
export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI environment variable is not defined.');
    }

    await mongoose.connect(uri);
    console.log('[db] MongoDB connected via Mongoose 8');
  } catch (err) {
    console.error('[db] Fatal MongoDB connection error:', err.message);
    process.exit(1);
  }
}
