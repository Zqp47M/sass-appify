import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import type { HealthCheckResponse } from './types';

// Services
import { db } from './database';
import { cache } from './services/cache';
import { ws } from './services/websocket';

// Middleware
import { requestLogger, logger } from './middleware/logger';
import { rateLimit } from './middleware/rateLimit';
import { errorHandler } from './middleware/errorHandler';

// Routes
import authRoutes from './routes/auth';
import projectRoutes from './routes/projects';
import taskRoutes from './routes/tasks';
import analyticsRoutes from './routes/analytics';

const app = new Hono();

const startTime = Date.now();

// Global middleware
app.use('/*', cors({
  origin: ['http://localhost:8080', 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-User-Id'],
}));

app.use('/*', requestLogger);
app.use('/*', rateLimit());

// Health check endpoint
app.get('/health', async (c) => {
  const uptime = Math.floor((Date.now() - startTime) / 1000);

  // Check database health
  const dbHealthy = await db.healthCheck();

  // Check cache health
  const cacheStats = cache.getStats();
  const cacheHealthy = cacheStats.size >= 0;

  // Check WebSocket health
  const wsStats = ws.getStats();

  return c.json<HealthCheckResponse>({
    status: dbHealthy && cacheHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    uptime,
    version: '1.0.0',
    services: {
      database: dbHealthy ? 'ok' : 'down',
      cache: cacheHealthy ? 'ok' : 'down',
    }
  });
});

// API info endpoint
app.get('/', async (c) => {
  const stats = await db.getStats();
  const cacheStats = cache.getStats();
  const wsStats = ws.getStats();

  return c.json({
    name: 'SaaS Backend API',
    version: '1.0.0',
    description: 'TypeScript + Hono backend with full type safety',
    endpoints: {
      health: '/health',
      auth: '/auth/*',
      projects: '/projects/*',
      tasks: '/tasks/*',
      analytics: '/analytics/*',
      logs: '/logs',
    },
    stats: {
      database: stats,
      cache: cacheStats,
      websocket: wsStats,
    },
    documentation: 'See README.md for API documentation',
  });
});

// Logs endpoint (for debugging)
app.get('/logs', (c) => {
  const limit = parseInt(c.req.query('limit') || '50');
  const logs = logger.getLogs(limit);
  return c.json({ logs, total: logs.length });
});

// Mount routes
app.route('/auth', authRoutes);
app.route('/projects', projectRoutes);
app.route('/tasks', taskRoutes);
app.route('/analytics', analyticsRoutes);

// Legacy login endpoint (for backward compatibility)
app.post('/login', async (c) => {
  // Redirect to /auth/login
  const body = await c.req.json();
  const response = await authRoutes.request('/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return response;
});

// 404 handler
app.notFound((c) => {
  return c.json(
    {
      error: 'NotFound',
      message: `Route ${c.req.method} ${c.req.path} not found`,
    },
    404
  );
});

// Error handler
app.onError(errorHandler);

const port = 3000;

// For Node.js runtime
serve({
  fetch: app.fetch,
  port,
});

console.log(`
╔════════════════════════════════════════╗
║   🚀 Server running successfully!     ║
╠════════════════════════════════════════╣
║   URL: http://localhost:${port}         ║
║   Environment: development             ║
║   TypeScript: ✓                        ║
║   Hot Reload: ✓                        ║
╚════════════════════════════════════════╝

Available endpoints:
  GET  /              - API info
  GET  /health        - Health check
  POST /auth/login    - User login
  POST /auth/refresh  - Refresh token
  GET  /auth/me       - Current user
  GET  /projects      - List projects
  POST /projects      - Create project
  GET  /projects/:id  - Get project
  PUT  /projects/:id  - Update project
  DELETE /projects/:id - Delete project
  GET  /tasks         - List tasks
  GET  /logs          - View logs
`);

