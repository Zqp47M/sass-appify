// In-memory data store

import type { User, Project } from './types';

export const users: User[] = [
  {
    id: 'user-1',
    email: 'demo@example.com',
    name: 'Demo User'
  },
  {
    id: 'user-2',
    email: 'test@example.com',
    name: 'Test User'
  }
];

export const projects: Project[] = [
  {
    id: 'proj-1',
    name: 'My First Project',
    description: 'A sample project to demonstrate the app',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
    ownerId: 'user-1'
  },
  {
    id: 'proj-2',
    name: 'Website Redesign',
    description: 'Redesigning the company website with modern UI',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-10T16:45:00Z',
    ownerId: 'user-1'
  },
  {
    id: 'proj-3',
    name: 'Mobile App Development',
    description: 'Building a cross-platform mobile application',
    createdAt: '2024-02-15T11:30:00Z',
    updatedAt: '2024-02-28T13:20:00Z',
    ownerId: 'user-1'
  },
  {
    id: 'proj-4',
    name: 'API Integration',
    description: 'Integrating third-party APIs for enhanced functionality',
    createdAt: '2024-03-01T08:15:00Z',
    updatedAt: '2024-03-05T10:00:00Z',
    ownerId: 'user-2'
  }
];

// Mock authentication - accepts any password for demo users
export function authenticateUser(email: string, password: string): User | null {
  const user = users.find(u => u.email === email);
  // In a real app, we'd verify the password. For mock, just check if user exists
  return user || null;
}

export function getProjectsByUserId(userId: string): Project[] {
  return projects.filter(p => p.ownerId === userId);
}

export function getProjectById(projectId: string): Project | undefined {
  return projects.find(p => p.id === projectId);
}

