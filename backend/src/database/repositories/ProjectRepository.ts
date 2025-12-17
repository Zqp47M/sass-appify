// Project repository with business logic
import { BaseRepository } from '../repository';
import type { Project, CreateProjectRequest, UpdateProjectRequest, ProjectStatus, ProjectPriority } from '../../types';

export class ProjectRepository extends BaseRepository<Project> {
  constructor(initialData: Project[] = []) {
    super();
    this.data = initialData;
  }

  async create(data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const project: Project = {
      ...data,
      id: this.generateId(),
      createdAt: this.getTimestamp(),
      updatedAt: this.getTimestamp(),
      progress: data.progress || 0,
      tags: data.tags || [],
      teamMembers: data.teamMembers || [data.ownerId],
    };

    this.data.push(project);
    return project;
  }

  async update(id: string, data: Partial<Project>): Promise<Project | null> {
    const updated = await super.update(id, {
      ...data,
      updatedAt: this.getTimestamp(),
    } as Partial<Project>);
    
    return updated;
  }

  async findByOwner(ownerId: string): Promise<Project[]> {
    return this.data.filter(p => 
      p.ownerId === ownerId || p.teamMembers?.includes(ownerId)
    );
  }

  async findByStatus(status: ProjectStatus): Promise<Project[]> {
    return this.findAll({ status } as Partial<Project>);
  }

  async findByPriority(priority: ProjectPriority): Promise<Project[]> {
    return this.findAll({ priority } as Partial<Project>);
  }

  async findByTag(tag: string): Promise<Project[]> {
    return this.data.filter(p => p.tags?.includes(tag));
  }

  async search(query: string): Promise<Project[]> {
    const lowerQuery = query.toLowerCase();
    return this.data.filter(p =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  async addTeamMember(projectId: string, userId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) return null;

    const teamMembers = project.teamMembers || [];
    if (!teamMembers.includes(userId)) {
      teamMembers.push(userId);
      return this.update(projectId, { teamMembers } as Partial<Project>);
    }

    return project;
  }

  async removeTeamMember(projectId: string, userId: string): Promise<Project | null> {
    const project = await this.findById(projectId);
    if (!project) return null;

    const teamMembers = (project.teamMembers || []).filter(id => id !== userId);
    return this.update(projectId, { teamMembers } as Partial<Project>);
  }

  async updateProgress(projectId: string, progress: number): Promise<Project | null> {
    return this.update(projectId, { progress: Math.min(100, Math.max(0, progress)) } as Partial<Project>);
  }

  async getStatsByOwner(ownerId: string): Promise<{
    total: number;
    byStatus: Record<ProjectStatus, number>;
    byPriority: Record<ProjectPriority, number>;
    averageProgress: number;
  }> {
    const projects = await this.findByOwner(ownerId);
    
    const byStatus: Record<string, number> = {};
    const byPriority: Record<string, number> = {};
    let totalProgress = 0;

    projects.forEach(p => {
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
      byPriority[p.priority] = (byPriority[p.priority] || 0) + 1;
      totalProgress += p.progress || 0;
    });

    return {
      total: projects.length,
      byStatus: byStatus as Record<ProjectStatus, number>,
      byPriority: byPriority as Record<ProjectPriority, number>,
      averageProgress: projects.length > 0 ? totalProgress / projects.length : 0,
    };
  }
}

