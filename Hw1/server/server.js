import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import { connectDB, disconnectDB } from './config/db.js';
import { startInMemoryMongo, stopInMemoryMongo } from './config/demoDb.js';
import TelemetryReel from './models/TelemetryReel.js';
import AppealSignature from './models/AppealSignature.js';
import reelsRouter from './routes/reels.js';
import { seedReels } from './seed.js';

const PORT = Number(process.env.PORT) || 5000;
const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '32kb' }));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    mode: process.env.MONGODB_MODE ?? 'external',
  });
});

app.use('/api/v2/reels', reelsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

// Centralized error middleware — always JSON, never an HTML stack trace.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error?.code === 11000) {
    return res.status(409).json({ error: 'Duplicate endorsement detected', code: 'E11000' });
  }

  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  console.error('[api] unhandled error:', error);
  return res.status(error?.status || 500).json({ error: error?.message || 'Internal server error' });
});

async function bootstrap() {
  if (!process.env.MONGODB_URI) {
    if (process.env.ALLOW_IN_MEMORY_DB === 'false') {
      throw new Error('MONGODB_URI missing and ALLOW_IN_MEMORY_DB=false');
    }
    console.warn('[db] MONGODB_URI missing — booting throwaway in-memory MongoDB for the demo');
    await startInMemoryMongo();
    process.env.AUTO_SEED = process.env.AUTO_SEED ?? 'true';
  } else {
    process.env.MONGODB_MODE = 'external';
  }

  await connectDB();
  await TelemetryReel.init();
  await AppealSignature.init();

  if (process.env.AUTO_SEED === 'true') {
    const { inserted, total } = await seedReels();
    console.log(`[seed] auto-seed complete (${inserted} inserted, ${total} total)`);
  }

  const server = app.listen(PORT, () => {
    console.log(`[api] http://localhost:${PORT}  (mode: ${process.env.MONGODB_MODE})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[api] ${signal} received — shutting down`);
    server.close();
    await disconnectDB();
    await stopInMemoryMongo();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch(async (error) => {
  console.error('[api] failed to start:', error.message);
  await stopInMemoryMongo().catch(() => {});
  process.exit(1);
});
