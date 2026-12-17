import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { MongoMemoryServer } from 'mongodb-memory-server';

/**
 * Demo-only MongoDB. The capstone must run with `npm run dev` on a machine
 * without MongoDB installed, so when MONGODB_URI is absent we boot a
 * throwaway mongod and point the normal connectDB() path at it.
 *
 * If a previously downloaded `mongod` binary is cached in the project
 * (`.cache/mongodb-bin`), it is reused so re-installing node_modules never
 * triggers another download.
 */
const cacheDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.cache');
const cachedBinary = path.join(
  cacheDir,
  'mongodb-bin',
  process.platform === 'win32' ? 'mongod.exe' : 'mongod',
);

let memoryServer = null;

export function getCachedBinaryPath() {
  return fs.existsSync(cachedBinary) ? cachedBinary : null;
}

export async function startInMemoryMongo() {
  if (memoryServer) return memoryServer;

  const options = {
    instance: {
      dbName: 'h4tv',
      storageEngine: 'wiredTiger',
    },
  };

  const systemBinary = getCachedBinaryPath();
  if (systemBinary) {
    options.binary = { systemBinary };
  }

  memoryServer = await MongoMemoryServer.create(options);

  process.env.MONGODB_URI = memoryServer.getUri('h4tv');
  process.env.MONGODB_MODE = 'in-memory';

  console.log(
    `[db] in-memory MongoDB ready (throwaway demo data, binary: ${systemBinary ? 'project cache' : 'downloaded'})`,
  );
  return memoryServer;
}

export async function stopInMemoryMongo() {
  if (!memoryServer) return;
  await memoryServer.stop();
  memoryServer = null;
}
