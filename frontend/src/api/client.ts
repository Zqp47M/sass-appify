// Typed API client for backend communication

import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenResponse,
  ProjectsResponse,
  ProjectDetailResponse,
  CreateProjectRequest,
  UpdateProjectRequest,
  DeleteProjectResponse,
  TasksResponse,
  HealthCheckResponse,
  SearchParams,
  User,
  ErrorResponse
} from '../types/api';

const API_BASE_URL = '/api';

class ApiError extends Error {
  constructor(public status: number, public error: ErrorResponse) {
    super(error.message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options?.headers) {
    Object.assign(headers, options.headers);
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (userId) {
    headers['X-User-Id'] = userId;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(response.status, data as ErrorResponse);
  }

  return data as T;
}

export const api = {
  // Authentication
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    return fetchApi<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  refreshToken: async (refreshToken: string): Promise<RefreshTokenResponse> => {
    return fetchApi<RefreshTokenResponse>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  },

  logout: async (): Promise<{ success: boolean; message: string }> => {
    return fetchApi('/auth/logout', {
      method: 'POST',
    });
  },

  getCurrentUser: async (): Promise<{ user: User }> => {
    return fetchApi('/auth/me');
  },

  // Projects
  getProjects: async (params?: SearchParams): Promise<ProjectsResponse> => {
    const queryParams = new URLSearchParams();
    if (params?.query) queryParams.append('query', params.query);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.priority) queryParams.append('priority', params.priority);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.pageSize) queryParams.append('pageSize', params.pageSize.toString());

    const query = queryParams.toString();
    return fetchApi<ProjectsResponse>(`/projects${query ? `?${query}` : ''}`);
  },

  getProject: async (id: string): Promise<ProjectDetailResponse> => {
    return fetchApi<ProjectDetailResponse>(`/projects/${id}`);
  },

  createProject: async (data: CreateProjectRequest): Promise<ProjectDetailResponse> => {
    return fetchApi<ProjectDetailResponse>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateProject: async (id: string, data: UpdateProjectRequest): Promise<ProjectDetailResponse> => {
    return fetchApi<ProjectDetailResponse>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteProject: async (id: string): Promise<DeleteProjectResponse> => {
    return fetchApi<DeleteProjectResponse>(`/projects/${id}`, {
      method: 'DELETE',
    });
  },

  // Tasks
  getTasks: async (projectId: string): Promise<TasksResponse> => {
    return fetchApi<TasksResponse>(`/tasks?projectId=${projectId}`);
  },

  // Health
  healthCheck: async (): Promise<HealthCheckResponse> => {
    return fetchApi<HealthCheckResponse>('/health');
  },
};

export { ApiError };

