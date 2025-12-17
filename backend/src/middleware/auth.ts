// Authentication middleware
import type { Context, Next } from 'hono';
import { UnauthorizedError } from './errorHandler';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role?: string;
}

// JWT verification (mock implementation - in production use proper JWT library)
export function verifyToken(token: string): AuthUser | null {
  try {
    // Mock token format: mock-token-{userId}-{timestamp}
    if (!token.startsWith('mock-token-')) {
      return null;
    }

    const parts = token.split('-');
    if (parts.length < 3) {
      return null;
    }

    const userId = parts[2];
    
    // In production, verify JWT signature and expiration
    // For now, just extract user ID from mock token
    return {
      id: userId,
      email: '', // Would be in JWT payload
      name: '', // Would be in JWT payload
    };
  } catch {
    return null;
  }
}

export const requireAuth = async (c: Context, next: Next) => {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  const user = verifyToken(token);

  if (!user) {
    throw new UnauthorizedError('Invalid or expired token');
  }

  // Store user in context for use in route handlers
  c.set('user', user);
  await next();
};

export const optionalAuth = async (c: Context, next: Next) => {
  const authHeader = c.req.header('Authorization');
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const user = verifyToken(token);
    if (user) {
      c.set('user', user);
    }
  }

  await next();
};

export const requireRole = (role: string) => {
  return async (c: Context, next: Next) => {
    const user = c.get('user') as AuthUser;
    
    if (!user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (user.role !== role && user.role !== 'admin') {
      throw new UnauthorizedError('Insufficient permissions');
    }

    await next();
  };
};

