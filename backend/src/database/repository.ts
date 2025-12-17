// Generic repository pattern for data access
// This abstraction allows easy swapping between in-memory, SQL, NoSQL databases

export interface Repository<T> {
  findAll(filter?: Partial<T>): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  findOne(filter: Partial<T>): Promise<T | null>;
  create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  count(filter?: Partial<T>): Promise<number>;
  exists(id: string): Promise<boolean>;
}

export interface QueryOptions {
  limit?: number;
  offset?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export abstract class BaseRepository<T extends { id: string }> implements Repository<T> {
  protected data: T[] = [];

  async findAll(filter?: Partial<T>): Promise<T[]> {
    if (!filter) return [...this.data];
    
    return this.data.filter(item => 
      Object.entries(filter).every(([key, value]) => 
        item[key as keyof T] === value
      )
    );
  }

  async findById(id: string): Promise<T | null> {
    return this.data.find(item => item.id === id) || null;
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    const results = await this.findAll(filter);
    return results[0] || null;
  }

  abstract create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;

  async update(id: string, data: Partial<T>): Promise<T | null> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return null;

    this.data[index] = { ...this.data[index], ...data };
    return this.data[index];
  }

  async delete(id: string): Promise<boolean> {
    const index = this.data.findIndex(item => item.id === id);
    if (index === -1) return false;

    this.data.splice(index, 1);
    return true;
  }

  async count(filter?: Partial<T>): Promise<number> {
    const items = await this.findAll(filter);
    return items.length;
  }

  async exists(id: string): Promise<boolean> {
    return this.data.some(item => item.id === id);
  }

  async query(filter: Partial<T>, options: QueryOptions = {}): Promise<T[]> {
    let results = await this.findAll(filter);

    // Sorting
    if (options.sortBy) {
      results.sort((a, b) => {
        const aVal = a[options.sortBy as keyof T];
        const bVal = b[options.sortBy as keyof T];
        
        if (aVal < bVal) return options.sortOrder === 'desc' ? 1 : -1;
        if (aVal > bVal) return options.sortOrder === 'desc' ? -1 : 1;
        return 0;
      });
    }

    // Pagination
    if (options.offset !== undefined || options.limit !== undefined) {
      const start = options.offset || 0;
      const end = options.limit ? start + options.limit : undefined;
      results = results.slice(start, end);
    }

    return results;
  }

  protected generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  protected getTimestamp(): string {
    return new Date().toISOString();
  }
}

