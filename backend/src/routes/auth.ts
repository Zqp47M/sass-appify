// Authentication routes
import { Hono } from 'hono';
import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  ErrorResponse,
} from '../types';
import { db } from '../database';
import { cache } from '../services/cache';
import { validateBody, ValidationRule } from '../middleware/validation';
import { authRateLimit } from '../middleware/rateLimit';
import { UnauthorizedError } from '../middleware/errorHandler';

const app = new Hono();

// Validation rules
const loginRules: ValidationRule[] = [
  { field: 'email', required: true, type: 'email' },
  { field: 'password', required: true, type: 'string', minLength: 1 },
];

const refreshTokenRules: ValidationRule[] = [
  { field: 'refreshToken', required: true, type: 'string' },
];

// Mock token generation
function generateToken(userId: string): string {
  return `mock-token-${userId}-${Date.now()}`;
}

function generateRefreshToken(userId: string): string {
  return `mock-refresh-${userId}-${Date.now()}`;
}

// POST /auth/login - User login
app.post('/login', authRateLimit(), validateBody(loginRules), async (c) => {
  const { email, password } = c.get('validatedBody') as LoginRequest;

  const user = await db.users.authenticate(email, password);

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Generate tokens
  const token = generateToken(user.id);
  const refreshToken = generateRefreshToken(user.id);
  const expiresIn = 3600; // 1 hour in seconds

  // Cache user session
  cache.set(`session:${token}`, user, expiresIn);
  cache.set(`refresh:${refreshToken}`, user.id, 7 * 24 * 3600); // 7 days

  return c.json<LoginResponse>({
    success: true,
    user,
    token,
    refreshToken,
    expiresIn,
  });
});

// POST /auth/refresh - Refresh access token
app.post('/refresh', validateBody(refreshTokenRules), async (c) => {
  const { refreshToken } = c.get('validatedBody') as RefreshTokenRequest;

  // Check cache for refresh token
  const userId = cache.get<string>(`refresh:${refreshToken}`);

  if (!userId) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const user = await db.users.findById(userId);

  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  // Generate new access token
  const token = generateToken(userId);
  const expiresIn = 3600; // 1 hour

  // Cache new session
  cache.set(`session:${token}`, user, expiresIn);

  return c.json<RefreshTokenResponse>({
    token,
    expiresIn,
  });
});

// POST /auth/logout - User logout
app.post('/logout', async (c) => {
  const authHeader = c.req.header('Authorization');

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    // Invalidate session cache
    cache.delete(`session:${token}`);
  }

  return c.json({ success: true, message: 'Logged out successfully' });
});

// GET /auth/me - Get current user
app.get('/me', async (c) => {
  const authHeader = c.req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing authorization header');
  }

  const token = authHeader.substring(7);

  // Try to get from cache first
  let user = cache.get(`session:${token}`);

  if (!user) {
    // Extract user ID from token
    if (!token.startsWith('mock-token-')) {
      throw new UnauthorizedError('Invalid token');
    }

    const parts = token.split('-');
    if (parts.length < 3) {
      throw new UnauthorizedError('Invalid token format');
    }

    const userId = parts[2];
    user = await db.users.findById(userId);

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    // Cache for future requests
    cache.set(`session:${token}`, user, 3600);
  }

  return c.json({ user });
});

export default app;

