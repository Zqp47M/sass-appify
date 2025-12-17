// Database service - central access point for all repositories
import { UserRepository } from './repositories/UserRepository';
import { ProjectRepository } from './repositories/ProjectRepository';
import { TaskRepository } from './repositories/TaskRepository';
import { users, projects, tasks } from '../data';

export class DatabaseService {
  public users: UserRepository;
  public projects: ProjectRepository;
  public tasks: TaskRepository;

  constructor() {
    // Initialize repositories with seed data
    this.users = new UserRepository(users);
    this.projects = new ProjectRepository(projects);
    this.tasks = new TaskRepository(tasks);
  }

  // Transaction support (simplified for in-memory)
  async transaction<T>(callback: (db: DatabaseService) => Promise<T>): Promise<T> {
    // In a real database, this would start a transaction
    // For in-memory, we just execute the callback
    try {
      return await callback(this);
    } catch (error) {
      // In a real database, we'd rollback here
      throw error;
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      await this.users.count();
      await this.projects.count();
      await this.tasks.count();
      return true;
    } catch {
      return false;
    }
  }

  // Reset database (useful for testing)
  async reset(): Promise<void> {
    this.users = new UserRepository(users);
    this.projects = new ProjectRepository(projects);
    this.tasks = new TaskRepository(tasks);
  }

  // Get statistics
  async getStats(): Promise<{
    users: number;
    projects: number;
    tasks: number;
  }> {
    return {
      users: await this.users.count(),
      projects: await this.projects.count(),
      tasks: await this.tasks.count(),
    };
  }
}

// Singleton instance
export const db = new DatabaseService();

