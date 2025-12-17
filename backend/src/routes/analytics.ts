// Analytics routes for dashboard statistics
import { Hono } from 'hono';
import { db } from '../database';
import { cache } from '../services/cache';
import { requireAuth } from '../middleware/auth';

const app = new Hono();

// GET /analytics/dashboard - Get dashboard statistics
app.get('/dashboard', requireAuth, async (c) => {
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  
  // Try cache first
  const cacheKey = `analytics:dashboard:${userId}`;
  const cached = cache.get(cacheKey);
  
  if (cached) {
    return c.json(cached);
  }
  
  // Get project statistics
  const projectStats = await db.projects.getStatsByOwner(userId);
  
  // Get all user's projects
  const projects = await db.projects.findByOwner(userId);
  
  // Get task statistics for all projects
  let totalTasks = 0;
  let completedTasks = 0;
  let inProgressTasks = 0;
  let todoTasks = 0;
  let overdueTasks = 0;
  
  for (const project of projects) {
    const taskStats = await db.tasks.getStatsByProject(project.id);
    totalTasks += taskStats.total;
    completedTasks += taskStats.byStatus.done || 0;
    inProgressTasks += taskStats.byStatus['in-progress'] || 0;
    todoTasks += taskStats.byStatus.todo || 0;
  }
  
  // Get overdue tasks
  const allOverdue = await db.tasks.getOverdueTasks();
  overdueTasks = allOverdue.filter(t => {
    const project = projects.find(p => p.id === t.projectId);
    return project !== undefined;
  }).length;
  
  // Get upcoming tasks (next 7 days)
  const allUpcoming = await db.tasks.getUpcomingTasks(7);
  const upcomingTasks = allUpcoming.filter(t => {
    const project = projects.find(p => p.id === t.projectId);
    return project !== undefined;
  }).length;
  
  const stats = {
    projects: {
      total: projectStats.total,
      byStatus: projectStats.byStatus,
      byPriority: projectStats.byPriority,
      averageProgress: Math.round(projectStats.averageProgress),
    },
    tasks: {
      total: totalTasks,
      completed: completedTasks,
      inProgress: inProgressTasks,
      todo: todoTasks,
      overdue: overdueTasks,
      upcoming: upcomingTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    },
    recentActivity: {
      // In a real app, we'd track activity logs
      lastProjectUpdate: projects.length > 0 
        ? projects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0].updatedAt
        : null,
    },
  };
  
  // Cache for 1 minute
  cache.set(cacheKey, stats, 60);
  
  return c.json(stats);
});

// GET /analytics/projects/:id - Get detailed project analytics
app.get('/projects/:id', requireAuth, async (c) => {
  const projectId = c.req.param('id');
  const userId = c.req.header('X-User-Id') || c.get('user')?.id || 'user-1';
  
  const project = await db.projects.findById(projectId);
  
  if (!project) {
    return c.json({ error: 'NotFound', message: 'Project not found' }, 404);
  }
  
  // Check access
  if (project.ownerId !== userId && !project.teamMembers?.includes(userId)) {
    return c.json({ error: 'Forbidden', message: 'Access denied' }, 403);
  }
  
  const taskStats = await db.tasks.getStatsByProject(projectId);
  const tasks = await db.tasks.findByProject(projectId);
  
  // Calculate velocity (tasks completed per day)
  const completedTasks = tasks.filter(t => t.status === 'done');
  const projectAge = Math.max(1, Math.floor(
    (Date.now() - new Date(project.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  ));
  const velocity = completedTasks.length / projectAge;
  
  // Time tracking
  const avgTimeToComplete = completedTasks.length > 0
    ? completedTasks.reduce((sum, task) => {
        const created = new Date(task.createdAt).getTime();
        const updated = new Date(task.updatedAt).getTime();
        return sum + (updated - created);
      }, 0) / completedTasks.length / (1000 * 60 * 60 * 24) // Convert to days
    : 0;
  
  const analytics = {
    project: {
      id: project.id,
      name: project.name,
      status: project.status,
      priority: project.priority,
      progress: project.progress,
      createdAt: project.createdAt,
      age: projectAge,
    },
    tasks: taskStats,
    performance: {
      velocity: Math.round(velocity * 100) / 100,
      avgTimeToComplete: Math.round(avgTimeToComplete * 10) / 10,
      estimatedCompletion: taskStats.total > 0 && velocity > 0
        ? Math.ceil((taskStats.total - taskStats.completed) / velocity)
        : null,
    },
  };
  
  return c.json(analytics);
});

export default app;

