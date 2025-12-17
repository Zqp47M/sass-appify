// Task routes
import { Hono } from 'hono';
import type { TasksResponse, CreateTaskRequest, Task } from '../types';
import { db } from '../database';
import { cache } from '../services/cache';
import { ws } from '../services/websocket';
import { requireAuth } from '../middleware/auth';
import { validateBody, ValidationRule } from '../middleware/validation';
import { NotFoundError, ForbiddenError, BadRequestError } from '../middleware/errorHandler';

const app = new Hono();

// Validation rules
const createTaskRules: ValidationRule[] = [
  { field: 'projectId', required: true, type: 'string' },
  { field: 'title', required: true, type: 'string', minLength: 3, maxLength: 200 },
  { field: 'description', required: false, type: 'string', maxLength: 1000 },
  { field: 'priority', required: false, type: 'string' },
  { field: 'assignedTo', required: false, type: 'string' },
  { field: 'dueDate', required: false, type: 'string' },
];

const updateTaskRules: ValidationRule[] = [
  { field: 'title', required: false, type: 'string', minLength: 3, maxLength: 200 },
  { field: 'description', required: false, type: 'string', maxLength: 1000 },
  { field: 'status', required: false, type: 'string' },
  { field: 'priority', required: false, type: 'string' },
  { field: 'assignedTo', required: false, type: 'string' },
  { field: 'dueDate', required: false, type: 'string' },
];

// GET /tasks?projectId=xxx - Get tasks for a project
app.get('/', requireAuth, async (c) => {
  const projectId = c.req.query('projectId');

  if (!projectId) {
    throw new BadRequestError('projectId is required');
  }

  const project = await db.projects.findById(projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  // Check access
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  // Try cache first
  const cacheKey = `tasks:${projectId}`;
  let tasks = cache.get<Task[]>(cacheKey);

  if (!tasks) {
    tasks = await db.tasks.findByProject(projectId);
    cache.set(cacheKey, tasks, 30); // Cache for 30 seconds
  }

  return c.json<TasksResponse>({
    tasks,
    total: tasks.length,
  });
});

// POST /tasks - Create new task
app.post('/', requireAuth, validateBody(createTaskRules), async (c) => {
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  const data = c.get('validatedBody') as CreateTaskRequest;

  // Verify project exists and user has access
  const project = await db.projects.findById(data.projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  const task = await db.tasks.create(data);

  // Invalidate cache
  cache.delete(`tasks:${data.projectId}`);

  // Emit WebSocket event
  ws.emitTaskCreated(task, userId);

  return c.json({ task }, 201);
});

// PUT /tasks/:id - Update task
app.put('/:id', requireAuth, validateBody(updateTaskRules), async (c) => {
  const taskId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  const data = c.get('validatedBody') as Partial<Task>;

  const existingTask = await db.tasks.findById(taskId);

  if (!existingTask) {
    throw new NotFoundError('Task');
  }

  // Verify project access
  const project = await db.projects.findById(existingTask.projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  const task = await db.tasks.update(taskId, data);

  if (!task) {
    throw new NotFoundError('Task');
  }

  // Invalidate cache
  cache.delete(`tasks:${task.projectId}`);

  // Emit WebSocket event
  ws.emitTaskUpdated(task, userId);

  return c.json({ task });
});

// DELETE /tasks/:id - Delete task
app.delete('/:id', requireAuth, async (c) => {
  const taskId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';

  const task = await db.tasks.findById(taskId);

  if (!task) {
    throw new NotFoundError('Task');
  }

  // Verify project access
  const project = await db.projects.findById(task.projectId);

  if (!project) {
    throw new NotFoundError('Project');
  }

  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    throw new ForbiddenError('You do not have access to this project');
  }

  const success = await db.tasks.delete(taskId);

  // Invalidate cache
  cache.delete(`tasks:${task.projectId}`);

  // Emit WebSocket event
  ws.emitTaskDeleted(taskId, task.projectId, userId);

  return c.json({
    success,
    message: success ? 'Task deleted successfully' : 'Failed to delete task'
  });
});

export default app;

