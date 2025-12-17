// In-memory data store

import type { User, Project, Task, CreateProjectRequest, UpdateProjectRequest } from './types';

export const users: User[] = [
  {
    id: 'user-1',
    email: 'demo@example.com',
    name: 'Demo User',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: new Date().toISOString(),
  },
  {
    id: 'user-2',
    email: 'test@example.com',
    name: 'Test User',
    role: 'user',
    createdAt: '2024-01-02T00:00:00Z',
    lastLoginAt: '2024-12-15T10:00:00Z',
  },
  {
    id: 'user-3',
    email: 'viewer@example.com',
    name: 'Viewer User',
    role: 'viewer',
    createdAt: '2024-01-03T00:00:00Z',
  }
];

export const projects: Project[] = [
  {
    id: 'proj-1',
    name: 'My First Project',
    description: 'A sample project to demonstrate the app',
    status: 'active',
    priority: 'high',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    ownerId: 'user-1',
    tags: ['demo', 'sample'],
    progress: 45,
    teamMembers: ['user-1', 'user-2'],
  },
  {
    id: 'proj-2',
    name: 'Website Redesign',
    description: 'Redesigning the company website with modern UI',
    status: 'active',
    priority: 'urgent',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-10T16:45:00Z',
    ownerId: 'user-1',
    tags: ['web', 'design', 'ui'],
    progress: 75,
    dueDate: '2024-12-31T23:59:59Z',
    teamMembers: ['user-1'],
  },
  {
    id: 'proj-3',
    name: 'Mobile App Development',
    description: 'Building a cross-platform mobile application',
    status: 'active',
    priority: 'medium',
    createdAt: '2024-02-15T11:30:00Z',
    updatedAt: '2024-02-28T13:20:00Z',
    ownerId: 'user-1',
    tags: ['mobile', 'react-native'],
    progress: 30,
    teamMembers: ['user-1', 'user-2'],
  },
  {
    id: 'proj-4',
    name: 'API Integration',
    description: 'Integrating third-party APIs for enhanced functionality',
    status: 'completed',
    priority: 'low',
    createdAt: '2024-03-01T08:15:00Z',
    updatedAt: '2024-03-05T10:00:00Z',
    ownerId: 'user-2',
    tags: ['api', 'integration'],
    progress: 100,
    teamMembers: ['user-2'],
  }
];

export const tasks: Task[] = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Setup project structure',
    description: 'Initialize the project with proper folder structure',
    status: 'done',
    priority: 'high',
    assignedTo: 'user-1',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-16T14:00:00Z',
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Implement authentication',
    description: 'Add user authentication with JWT',
    status: 'in-progress',
    priority: 'high',
    assignedTo: 'user-1',
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
  },
  {
    id: 'task-3',
    projectId: 'proj-2',
    title: 'Design homepage mockup',
    description: 'Create Figma mockups for the new homepage',
    status: 'done',
    priority: 'urgent',
    assignedTo: 'user-1',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-05T16:00:00Z',
  },
];

// Mock authentication - accepts any password for demo users
export function authenticateUser(email: string, password: string): User | null {
  const user = users.find(u => u.email === email);
  // In a real app, we'd verify the password. For mock, just check if user exists
  if (user) {
    // Update last login
    user.lastLoginAt = new Date().toISOString();
  }
  return user || null;
}

export function getUserById(userId: string): User | undefined {
  return users.find(u => u.id === userId);
}

export function getProjectsByUserId(userId: string): Project[] {
  return projects.filter(p => p.ownerId === userId || p.teamMembers?.includes(userId));
}

export function getProjectById(projectId: string): Project | undefined {
  return projects.find(p => p.id === projectId);
}

export function createProject(userId: string, data: CreateProjectRequest): Project {
  const now = new Date().toISOString();
  const project: Project = {
    id: `proj-${Date.now()}`,
    name: data.name,
    description: data.description,
    status: data.status || 'active',
    priority: data.priority || 'medium',
    tags: data.tags || [],
    dueDate: data.dueDate,
    progress: 0,
    createdAt: now,
    updatedAt: now,
    ownerId: userId,
    teamMembers: [userId],
  };

  projects.push(project);
  return project;
}

export function updateProject(projectId: string, data: UpdateProjectRequest): Project | null {
  const project = projects.find(p => p.id === projectId);

  if (!project) {
    return null;
  }

  if (data.name !== undefined) project.name = data.name;
  if (data.description !== undefined) project.description = data.description;
  if (data.status !== undefined) project.status = data.status;
  if (data.priority !== undefined) project.priority = data.priority;
  if (data.tags !== undefined) project.tags = data.tags;
  if (data.dueDate !== undefined) project.dueDate = data.dueDate;
  if (data.progress !== undefined) project.progress = data.progress;

  project.updatedAt = new Date().toISOString();

  return project;
}

export function deleteProject(projectId: string): boolean {
  const index = projects.findIndex(p => p.id === projectId);

  if (index === -1) {
    return false;
  }

  projects.splice(index, 1);

  // Also delete associated tasks
  const taskIndices = tasks.map((t, i) => t.projectId === projectId ? i : -1).filter(i => i !== -1);
  taskIndices.reverse().forEach(i => tasks.splice(i, 1));

  return true;
}

export function getTasksByProjectId(projectId: string): Task[] {
  return tasks.filter(t => t.projectId === projectId);
}

export function getTaskById(taskId: string): Task | undefined {
  return tasks.find(t => t.id === taskId);
}

