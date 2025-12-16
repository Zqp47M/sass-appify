// Typed API client for backend communication

import type {
  LoginRequest,
  LoginResponse,
  ProjectsResponse,
  ProjectDetailResponse,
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
  // POST /login
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    return fetchApi<LoginResponse>('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  // GET /projects
  getProjects: async (): Promise<ProjectsResponse> => {
    return fetchApi<ProjectsResponse>('/projects');
  },

  // GET /projects/:id
  getProject: async (id: string): Promise<ProjectDetailResponse> => {
    return fetchApi<ProjectDetailResponse>(`/projects/${id}`);
  },
};

export { ApiError };

