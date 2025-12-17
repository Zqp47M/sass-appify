// Request logging middleware
import type { Context, Next } from 'hono';

export interface LogEntry {
  timestamp: string;
  method: string;
  path: string;
  status?: number;
  duration?: number;
  userAgent?: string;
  ip?: string;
  userId?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000;

  log(entry: LogEntry) {
    this.logs.push(entry);
    
    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console output with colors
    const statusColor = entry.status && entry.status >= 400 ? '\x1b[31m' : '\x1b[32m';
    const reset = '\x1b[0m';
    const duration = entry.duration ? `${entry.duration}ms` : '-';
    
    console.log(
      `${entry.timestamp} ${statusColor}${entry.status || '-'}${reset} ${entry.method} ${entry.path} ${duration}`
    );
  }

  getLogs(limit = 100): LogEntry[] {
    return this.logs.slice(-limit);
  }

  clear() {
    this.logs = [];
  }
}

export const logger = new Logger();

export const requestLogger = async (c: Context, next: Next) => {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;
  const userAgent = c.req.header('user-agent');
  const userId = c.req.header('X-User-Id');

  await next();

  const duration = Date.now() - start;
  const status = c.res.status;

  logger.log({
    timestamp: new Date().toISOString(),
    method,
    path,
    status,
    duration,
    userAgent,
    userId,
  });
};

