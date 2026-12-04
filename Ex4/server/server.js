/**
 * Server entrypoint — Exercise 1.2 & 2.2
 *
 * Express 5 server with centralized error handling, CORS, JSON body parsing,
 * health check, Mongoose 8 connection, and MongoDB Change Stream broadcaster.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import reelsRouter from './routes/reels.js';
import messagesRouter from './routes/messages.js';
import { connectDB } from './config/db.js';
import { startMessageChangeStream } from './changeStream.js';

const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(reelsRouter);
app.use(messagesRouter);

/** 404 fallback handler */
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/** Centralized Express 5 error-handling middleware */
app.use((err, _req, res, _next) => {
  console.error('[server] Error:', err.message);

  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  await connectDB();

  const messageStream = startMessageChangeStream();

  const shutdown = async () => {
    console.log('[server] Shutting down gracefully…');
    try {
      await messageStream.close();
    } catch (err) {
      console.error('[server] Failed to close change stream:', err.message);
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  app.listen(PORT, () => {
    console.log(`[server] Listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[server] Fatal startup error:', err.message);
  process.exit(1);
});
