// Project routes
import { Hono } from 'hono';
import type {
  ProjectsResponse,
  ProjectDetailResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
  DeleteProjectResponse,
  ErrorResponse,
  SearchParams,
} from '../types';
import { db } from '../database';
import { cache } from '../services/cache';
import { ws } from '../services/websocket';
import { requireAuth } from '../middleware/auth';
import { validateBody, ValidationRule } from '../middleware/validation';
import { NotFoundError, ForbiddenError } from '../middleware/errorHandler';

const app = new Hono();

// Validation rules
const createProjectRules: ValidationRule[] = [
  { field: 'name', required: true, type: 'string', minLength: 3, maxLength: 100 },
  { field: 'description', required: true, type: 'string', minLength: 10, maxLength: 500 },
  { field: 'status', required: false, type: 'string' },
  { field: 'priority', required: false, type: 'string' },
  { field: 'tags', required: false },
  { field: 'dueDate', required: false, type: 'string' },
];

const updateProjectRules: ValidationRule[] = [
  { field: 'name', required: false, type: 'string', minLength: 3, maxLength: 100 },
  { field: 'description', required: false, type: 'string', minLength: 10, maxLength: 500 },
  { field: 'status', required: false, type: 'string' },
  { field: 'priority', required: false, type: 'string' },
  { field: 'tags', required: false },
  { field: 'dueDate', required: false, type: 'string' },
  { field: 'progress', required: false, type: 'number', min: 0, max: 100 },
];

// GET /projects - Get all projects for authenticated user
app.get('/', requireAuth, async (c) => {
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';

  // Get query parameters for filtering/pagination
  const query = c.req.query('query');
  const status = c.req.query('status');
  const priority = c.req.query('priority');
  const page = parseInt(c.req.query('page') || '1');
  const pageSize = parseInt(c.req.query('pageSize') || '10');

  // Try cache first
  const cacheKey = `projects:${userId}:${query}:${status}:${priority}:${page}:${pageSize}`;
  const cached = cache.get<ProjectsResponse>(cacheKey);

  if (cached) {
    return c.json<ProjectsResponse>(cached);
  }

  let projects = await db.projects.findByOwner(userId);

  // Apply filters
  if (query) {
    projects = await db.projects.search(query);
    projects = projects.filter(p => p.ownerId === userId || p.teamMembers?.includes(userId));
  }

  if (status) {
    projects = projects.filter(p => p.status === status);
  }

  if (priority) {
    projects = projects.filter(p => p.priority === priority);
  }

  // Apply pagination
  const total = projects.length;
  const start = (page - 1) * pageSize;
  const paginatedProjects = projects.slice(start, start + pageSize);

  const response: ProjectsResponse = {
    projects: paginatedProjects,
    total,
    page,
    pageSize,
  };

  // Cache for 30 seconds
  cache.set(cacheKey, response, 30);

  return c.json<ProjectsResponse>(response);
});

// GET /projects/:id - Get project by ID
app.get('/:id', requireAuth, async (c) => {
  const projectId = c.req.param('id');

  // Try cache first
  const cacheKey = `project:${projectId}`;
  let project = cache.get(cacheKey);

  if (!project) {
    project = await db.projects.findById(projectId);
    if (project) {
      cache.set(cacheKey, project, 60); // Cache for 1 minute
    }
  }

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Check access
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  return c.json<ProjectDetailResponse>({ project });
});

// POST /projects - Create new project
app.post('/', requireAuth, validateBody(createProjectRules), async (c) => {
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  const data = c.get('validatedBody') as CreateProjectRequest;

  const project = await db.projects.create({
    ...data,
    ownerId: userId,
  });

  // Invalidate cache
  cache.deletePattern(`projects:${userId}:*`);

  // Emit WebSocket event
  ws.emitProjectCreated(project, userId);

  return c.json<ProjectDetailResponse>({ project }, 201);
});

// PUT /projects/:id - Update project
app.put('/:id', requireAuth, validateBody(updateProjectRules), async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  const data = c.get('validatedBody') as UpdateProjectRequest;

  const existingProject = await db.projects.findById(projectId);

  if (!existingProject) {
    throw new NotFoundError('Project');
  }

  // Check ownership
  if (existingProject.ownerId !== userId) {
    throw new ForbiddenError('You can only update your own projects');
  }

  const project = await db.projects.update(projectId, data);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Invalidate cache
  cache.delete(`project:${projectId}`);
  cache.deletePattern(`projects:${userId}:*`);

  // Emit WebSocket event
  ws.emitProjectUpdated(project, userId);

  return c.json<ProjectDetailResponse>({ project });
});

// DELETE /projects/:id - Delete project
app.delete('/:id', requireAuth, async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';

  const project = await db.projects.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Check ownership
  if (project.ownerId !== userId) {
    throw new ForbiddenError('You can only delete your own projects');
  }

  // Delete associated tasks
  await db.tasks.deleteByProject(projectId);

  const success = await db.projects.delete(projectId);

  // Invalidate cache
  cache.delete(`project:${projectId}`);
  cache.deletePattern(`projects:${userId}:*`);

  // Emit WebSocket event
  ws.emitProjectDeleted(projectId, userId);

  return c.json<DeleteProjectResponse>({
    success,
    message: success ? 'Project deleted successfully' : 'Failed to delete project'
  });
});

// GET /projects/:id/stats - Get project statistics
app.get('/:id/stats', requireAuth, async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';

  const project = await db.projects.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Check access
  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  const taskStats = await db.tasks.getStatsByProject(projectId);

  return c.json({
    project: {
      id: project.id,
      name: project.name,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
    },
    tasks: taskStats,
  });
});

export default app;

