import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

let memoryServer = null;

// Use the cached mongod binary from Hw1 if available
const cacheDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'Hw1', '.cache', 'mongodb-bin');
const cachedBinary = path.join(cacheDir, 'mongod.exe');

/**
 * Connect to MongoDB using Mongoose 8.
 * - If MONGODB_URI is set (Atlas), use it.
 * - Otherwise, boot an in-memory MongoDB (standalone for local dev, Change Streams require Atlas).
 * ZERO deprecated options — Mongoose 8 driver handles everything.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (uri) {
    // Production / Atlas mode
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 60000,
    });
    const { host, port, name } = mongoose.connection;
    console.log(`[db] connected → ${host}:${port}/${name} (Atlas)`);
    return mongoose.connection;
  }

  // Local dev mode: use in-memory MongoDB (standalone)
  // Note: Change Streams require Replica Set (Atlas), so we'll run standalone for local dev
  // and the Change Stream will be disabled with a warning.
  console.warn('[db] MONGODB_URI not set — starting in-memory MongoDB (standalone) for local dev');
  
  const options = {
    instance: {
      dbName: 'lab5_chat',
      storageEngine: 'wiredTiger',
    },
  };

  // Use cached binary if available (Hw1's 8.3.16)
  if (cachedBinary && fs.existsSync(cachedBinary)) {
    console.log('[db] Using cached mongod binary from Hw1 (standalone mode)');
    options.binary = { systemBinary: cachedBinary };
  } else {
    // Fallback to downloading MongoDB 6.0.17 (stable on Windows)
    options.binary = { version: '6.0.17' };
    console.warn('[db] Using MongoDB 6.0.17 for Windows compatibility');
  }

  memoryServer = await MongoMemoryServer.create(options);

  // Get the URI (standalone)
  const memUri = memoryServer.getUri('lab5_chat');
  
  await mongoose.connect(memUri, {
    serverSelectionTimeoutMS: 60000,
  });

  const { host, port, name } = mongoose.connection;
  console.log(`[db] connected → ${host}:${port}/${name} (in-memory standalone)`);
  console.warn('[db] Change Streams require Replica Set (Atlas) — real-time broadcasts disabled in local dev');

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
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
    console.log('[db] in-memory MongoDB stopped');
  }
}
