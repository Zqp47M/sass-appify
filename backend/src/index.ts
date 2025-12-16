import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { serve } from '@hono/node-server';
import type {
  LoginRequest,
  LoginResponse,
  ProjectsResponse,
  ProjectDetailResponse,
  ErrorResponse
} from './types';
import { authenticateUser, getProjectsByUserId, getProjectById } from './data';

const app = new Hono();
const port = 3001;

// Enable CORS for frontend
app.use('/*', cors({
  origin: [`http://localhost:${port}`, `http://localhost:${port}`],
  credentials: true
}));

// POST /login - Mock authentication
app.post('/login', async (c) => {
  console.log('Login request received');
  try {
    const body = await c.req.json<LoginRequest>();
    const { email, password } = body;

    if (!email || !password) {
      return c.json<ErrorResponse>({ 
        error: 'ValidationError',
        message: 'Email and password are required' 
      }, 400);
    }

    const user = authenticateUser(email, password);

    if (!user) {
      return c.json<LoginResponse>({ 
        success: false,
        message: 'Invalid credentials' 
      }, 401);
    }

    // Mock token generation
    const token = `mock-token-${user.id}-${Date.now()}`;

    return c.json<LoginResponse>({
      success: true,
      user,
      token
    });
  } catch (error) {
    return c.json<ErrorResponse>({ 
      error: 'ServerError',
      message: 'An error occurred during login' 
    }, 500);
  }
});

// GET /projects - Get all projects for authenticated user
app.get('/projects', async (c) => {
  try {
    // In a real app, we'd extract userId from the auth token
    // For mock, we'll use a header or default to user-1
    const userId = c.req.header('X-User-Id') || 'user-1';
    
    const projects = getProjectsByUserId(userId);

    return c.json<ProjectsResponse>({ projects });
  } catch (error) {
    return c.json<ErrorResponse>({ 
      error: 'ServerError',
      message: 'An error occurred while fetching projects' 
    }, 500);
  }
});

// GET /projects/:id - Get project by ID
app.get('/projects/:id', async (c) => {
  try {
    const projectId = c.req.param('id');
    const project = getProjectById(projectId);

    if (!project) {
      return c.json<ErrorResponse>({ 
        error: 'NotFound',
        message: 'Project not found' 
      }, 404);
    }

    // In a real app, we'd verify the user has access to this project
    const userId = c.req.header('X-User-Id') || 'user-1';
    if (project.ownerId !== userId) {
      return c.json<ErrorResponse>({ 
        error: 'Forbidden',
        message: 'You do not have access to this project' 
      }, 403);
    }

    return c.json<ProjectDetailResponse>({ project });
  } catch (error) {
    return c.json<ErrorResponse>({ 
      error: 'ServerError',
      message: 'An error occurred while fetching the project' 
    }, 500);
  }
});

// Health check endpoint
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});


// For Node.js runtime
serve({
  fetch: app.fetch,
  port,
});

console.log(`🚀 Server running at http://localhost:${port}`);

