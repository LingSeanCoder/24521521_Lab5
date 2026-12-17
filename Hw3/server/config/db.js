import mongoose from 'mongoose';

/**
 * Connect to MongoDB using Mongoose 8.
 * ZERO deprecated options — Mongoose 8 driver handles everything.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI missing — set it in server/.env (Atlas Replica Set URI required for Change Streams)');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri);

  const { host, port, name } = mongoose.connection;
  console.log(`[db] connected → ${host}:${port}/${name}`);

  return mongoose.connection;
}

/**
 * Clean disconnect for graceful shutdown.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('[db] disconnected');
  }
}
