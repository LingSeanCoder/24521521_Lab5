import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

import { connectDB, disconnectDB } from './config/db.js';
import { getPusherClient, resetPusherClient } from './config/pusher.js';
import { startScopedMessageStream } from './changeStream.js';
import roomsRouter from './routes/rooms.js';
import messagesRouter from './routes/messages.js';

const app = express();

// CORS allowlist from CLIENT_ORIGIN (comma-separated for local + deployed)
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: '64kb' }));
app.disable('x-powered-by');

/**
 * Health check endpoint
 */
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    rooms: ['appeal-hub', 'hhnky-tactical'],
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

/**
 * API Routes
 */
app.use('/api/v2/rooms', roomsRouter);
app.use('/api/v2/messages', messagesRouter);

/**
 * 404 Fallback
 */
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

/**
 * Centralized Error Middleware (Express 5)
 * Returns clean JSON, handles Mongoose ValidationError/CastError with 400.
 */
app.use((err, _req, res, _next) => {
  if (err?.name === 'ValidationError') {
    return res.status(400).json({ error: 'Validation failed', details: err.message });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid ID format' });
  }

  console.error('[server] Error:', err?.message || err);
  const status = err?.status || 500;
  const message = status === 500 ? 'Internal server error' : err.message;
  res.status(status).json({ error: message });
});

/**
 * Graceful shutdown handler
 */
let changeStream = null;
let httpServer = null;

async function shutdown(signal) {
  console.log(`\n[server] ${signal} received — shutting down gracefully`);

  if (changeStream) {
    try {
      await changeStream.close();
      console.log('[server] Change Stream closed');
    } catch (e) {
      console.warn('[server] Change Stream close error:', e.message);
    }
  }

  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
    console.log('[server] HTTP server closed');
  }

  await disconnectDB();
  resetPusherClient();

  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

/**
 * Bootstrap server
 */
async function bootstrap() {
  try {
    await connectDB();

    const pusherClient = getPusherClient();
    changeStream = startScopedMessageStream(pusherClient);

    const port = Number(process.env.PORT) || 5000;
    httpServer = app.listen(port, () => {
      console.log(`[server] HTTP listening on http://localhost:${port}`);
      console.log('[server] CORS allowlist:', allowedOrigins.join(', '));
    });
  } catch (error) {
    console.error('[server] Failed to start:', error.message);
    process.exit(1);
  }
}

bootstrap();
