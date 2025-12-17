// Global error handling middleware
import type { Context } from 'hono';
import { logger } from './logger';

export interface AppError extends Error {
  status?: number;
  code?: string;
  details?: any;
}

export class HttpError extends Error implements AppError {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export class NotFoundError extends HttpError {
  constructor(resource: string) {
    super(404, 'NotFound', `${resource} not found`);
  }
}

export class UnauthorizedError extends HttpError {
  constructor(message = 'Unauthorized') {
    super(401, 'Unauthorized', message);
  }
}

export class ForbiddenError extends HttpError {
  constructor(message = 'Forbidden') {
    super(403, 'Forbidden', message);
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string, details?: any) {
    super(400, 'BadRequest', message, details);
  }
}

export class ConflictError extends HttpError {
  constructor(message: string) {
    super(409, 'Conflict', message);
  }
}

export const errorHandler = (err: Error, c: Context) => {
  // Log error
  logger.log({
    timestamp: new Date().toISOString(),
    method: c.req.method,
    path: c.req.path,
    status: (err as AppError).status || 500,
  });

  console.error('Error:', err);

  // Handle known errors
  if (err instanceof HttpError) {
    return c.json(
      {
        error: err.code,
        message: err.message,
        ...(err.details && { details: err.details }),
      },
      err.status
    );
  }

  // Handle validation errors
  if (err.name === 'ValidationError') {
    return c.json(
      {
        error: 'ValidationError',
        message: err.message,
      },
      400
    );
  }

  // Handle unknown errors
  return c.json(
    {
      error: 'InternalServerError',
      message: process.env.NODE_ENV === 'production' 
        ? 'An unexpected error occurred' 
        : err.message,
    },
    500
  );
};

