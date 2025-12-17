// Task repository with business logic
import { BaseRepository } from '../repository';
import type { Task, CreateTaskRequest, ProjectPriority } from '../../types';

export class TaskRepository extends BaseRepository<Task> {
  constructor(initialData: Task[] = []) {
    super();
    this.data = initialData;
  }

  async create(data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const task: Task = {
      ...data,
      id: this.generateId(),
      status: 'todo',
      priority: data.priority || 'medium',
      createdAt: this.getTimestamp(),
      updatedAt: this.getTimestamp(),
    };

    this.data.push(task);
    return task;
  }

  async update(id: string, data: Partial<Task>): Promise<Task | null> {
    return super.update(id, {
      ...data,
      updatedAt: this.getTimestamp(),
    } as Partial<Task>);
  }

  async findByProject(projectId: string): Promise<Task[]> {
    return this.findAll({ projectId } as Partial<Task>);
  }

  async findByAssignee(assignedTo: string): Promise<Task[]> {
    return this.findAll({ assignedTo } as Partial<Task>);
  }

  async findByStatus(status: 'todo' | 'in-progress' | 'done'): Promise<Task[]> {
    return this.findAll({ status } as Partial<Task>);
  }

  async findByPriority(priority: ProjectPriority): Promise<Task[]> {
    return this.findAll({ priority } as Partial<Task>);
  }

  async updateStatus(id: string, status: 'todo' | 'in-progress' | 'done'): Promise<Task | null> {
    return this.update(id, { status } as Partial<Task>);
  }

  async assignTask(id: string, userId: string): Promise<Task | null> {
    return this.update(id, { assignedTo: userId } as Partial<Task>);
  }

  async deleteByProject(projectId: string): Promise<number> {
    const tasks = await this.findByProject(projectId);
    let deleted = 0;

    for (const task of tasks) {
      if (await this.delete(task.id)) {
        deleted++;
      }
    }

    return deleted;
  }

  async getStatsByProject(projectId: string): Promise<{
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    completed: number;
    completionRate: number;
  }> {
    const tasks = await this.findByProject(projectId);
    
    const byStatus: Record<string, number> = { todo: 0, 'in-progress': 0, done: 0 };
    const byPriority: Record<string, number> = { low: 0, medium: 0, high: 0, urgent: 0 };

    tasks.forEach(t => {
      byStatus[t.status] = (byStatus[t.status] || 0) + 1;
      byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
    });

    const completed = byStatus.done || 0;
    const completionRate = tasks.length > 0 ? (completed / tasks.length) * 100 : 0;

    return {
      total: tasks.length,
      byStatus,
      byPriority,
      completed,
      completionRate,
    };
  }

  async getOverdueTasks(): Promise<Task[]> {
    const now = new Date();
    return this.data.filter(t => 
      t.dueDate && 
      new Date(t.dueDate) < now && 
      t.status !== 'done'
    );
  }

  async getUpcomingTasks(days: number = 7): Promise<Task[]> {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    
    return this.data.filter(t => 
      t.dueDate && 
      new Date(t.dueDate) >= now && 
      new Date(t.dueDate) <= future &&
      t.status !== 'done'
    );
  }
}

