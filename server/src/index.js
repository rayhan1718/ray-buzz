/**
 * RAY BUZZ API server.
 *
 * Responsibilities:
 *   • serve the product/category catalog
 *   • persist admin edits to server/data
 *   • proxy chatbot requests to FreeModel (API key stays here)
 *   • serve the built React app in production
 */

import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cors from 'cors';

import { config, PROJECT_ROOT, reportConfig } from './config.js';
import { seedIfNeeded } from './store/repository.js';
import catalogRoutes from './routes/catalog.routes.js';
import adminRoutes from './routes/admin.routes.js';
import chatRoutes from './routes/chat.routes.js';

import { adminIsConfigured } from './middleware/adminAuth.js';
import { closeStore } from './store/catalogStore.js';

const app = express();

app.disable('x-powered-by');

app.use(cors((req, callback) => {
  const origin = req.get('origin');
  const host = req.get('host');
  const allowed = !origin || origin === 'https://' + host || origin === 'http://' + host ||
    config.clientOrigins.includes(origin);
  if (!allowed) return callback(Object.assign(new Error('Browser origin is not allowed.'), { status: 403 }));
  callback(null, { origin: Boolean(origin), credentials: false });
}));
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'ray-buzz-api',
    aiConfigured: Boolean(config.ai.apiKey),
    adminConfigured: adminIsConfigured(),
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.use('/api', catalogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.', code: 'NOT_FOUND' });
});

// ── Production: serve the built React app ────────────────────
const clientDist = path.join(PROJECT_ROOT, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use('/assets', express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
  console.log('[server] Serving built client from client/dist');
}

// ── Error handler ────────────────────────────────────────────
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status ?? 500;
  if (status >= 500) console.error('[server] Unhandled error:', error);
  return res.status(status).json({
    error: status >= 500 ? 'Something went wrong on our side. Please try again.' : error.message,
    code: error.code ?? 'INTERNAL_ERROR',
  });
});

try {
  await seedIfNeeded();
} catch {
  console.error('[store] Could not initialize the configured catalog. Check the data files or MongoDB connection.');
  await closeStore();
  process.exit(1);
}

const server = app.listen(config.port, () => {
  console.log(`\n  RAY BUZZ API  →  http://localhost:${server.address().port}`);
  console.log(`  Health check  →  http://localhost:${server.address().port}/api/health\n`);
  for (const note of reportConfig()) console.log(`  • ${note}`);
  console.log('');
});

/** Graceful shutdown so --watch restarts never leave a stale port. */
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    console.log(`\n[server] ${signal} received — shutting down.`);
    server.close(async () => { await closeStore(); process.exit(0); });
    setTimeout(() => process.exit(0), 5000).unref();
  });
}

export default app;