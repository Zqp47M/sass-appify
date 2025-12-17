// User repository with business logic
import { BaseRepository } from '../repository';
import type { User } from '../../types';

export class UserRepository extends BaseRepository<User> {
  constructor(initialData: User[] = []) {
    super();
    this.data = initialData;
  }

  async create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const user: User = {
      ...data,
      id: this.generateId(),
      createdAt: this.getTimestamp(),
      lastLoginAt: this.getTimestamp(),
    };

    this.data.push(user);
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({ email } as Partial<User>);
  }

  async updateLastLogin(id: string): Promise<User | null> {
    return this.update(id, { lastLoginAt: this.getTimestamp() } as Partial<User>);
  }

  async findByRole(role: 'admin' | 'user' | 'viewer'): Promise<User[]> {
    return this.findAll({ role } as Partial<User>);
  }

  async authenticate(email: string, password: string): Promise<User | null> {
    // In a real app, we'd verify password hash
    // For mock, just check if user exists
    const user = await this.findByEmail(email);
    if (user) {
      await this.updateLastLogin(user.id);
    }
    return user;
  }
}

