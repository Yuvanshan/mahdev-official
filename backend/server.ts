import 'dotenv/config';
import express from 'express';
import apiRouter from './api/index.js';
import { runMigrations } from './db/index.js';
import { createTursoRouter } from './api/tursoRoutes.js';
import sitemapHandler from './api/handlers/sitemap.js';
import robotsHandler from './api/handlers/robots.js';
import llmsHandler from './api/handlers/llms.js';

const app = express();
const port = Number(process.env.BACKEND_PORT || process.env.PORT || 4000);
app.disable('x-powered-by');
// Vercel adds the full header set in production (vercel.json); these cover the standalone server.
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Same cap as the serverless API: large uploads go straight to storage, not through JSON.
app.use(express.json({
  limit: '4mb',
  // Kept for handlers that verify a signature over the exact bytes (WhatsApp webhook).
  verify: (req, _res, buffer) => {
    (req as typeof req & { rawBody?: Buffer }).rawBody = buffer;
  },
}));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));
app.get('/sitemap.xml', (req, res) => {
  void sitemapHandler(req, res);
});
app.get('/robots.txt', (req, res) => {
  robotsHandler(req, res);
});
app.get('/llms.txt', (req, res) => {
  llmsHandler(req, res);
});
app.use('/api/database', createTursoRouter());
app.use('/api', apiRouter);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'mahdev-backend',
    mode: 'separated-backend',
    docs: '/api/health',
  });
});

async function start() {
  const migrationResult = await runMigrations();
  console.log('[backend] migrations:', JSON.stringify(migrationResult));
  console.log('[backend] Turso connected and schema verified');

  app.listen(port, () => {
    console.log(`[backend] listening on http://localhost:${port}`);
  });
}

void start().catch((error) => {
  console.error('[backend] startup failed', error);
  process.exit(1);
});

export default app;
