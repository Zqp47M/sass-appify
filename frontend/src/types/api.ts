// Shared types matching backend API

export interface User {
  id: string;
  email: string;
  name: string;
  role?: 'admin' | 'user' | 'viewer';
  avatar?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  refreshToken?: string;
  expiresIn?: number;
  message?: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  token: string;
  expiresIn: number;
}

export type ProjectStatus = 'active' | 'archived' | 'completed' | 'on-hold';
export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  tags?: string[];
  dueDate?: string;
  progress?: number; // 0-100
  teamMembers?: string[]; // User IDs
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  tags?: string[];
  dueDate?: string;
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  tags?: string[];
  dueDate?: string;
  progress?: number;
}

export interface ProjectsResponse {
  projects: Project[];
  total: number;
  page?: number;
  pageSize?: number;
}

export interface ProjectDetailResponse {
  project: Project;
}

export interface DeleteProjectResponse {
  success: boolean;
  message: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: ProjectPriority;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
}

export interface CreateTaskRequest {
  projectId: string;
  title: string;
  description?: string;
  priority?: ProjectPriority;
  assignedTo?: string;
  dueDate?: string;
}

export interface TasksResponse {
  tasks: Task[];
  total: number;
}

export interface ErrorResponse {
  error: string;
  message: string;
  errors?: Record<string, string>;
  details?: any;
}

export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
  uptime: number;
  version: string;
  services?: {
    database?: 'ok' | 'down';
    cache?: 'ok' | 'down';
  };
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  query?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  tags?: string[];
}

