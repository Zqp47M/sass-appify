// In-memory cache service with TTL support (Redis-like interface)

interface CacheEntry<T> {
  value: T;
  expiresAt: number | null;
}

export class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private cleanupInterval: NodeJS.Timeout;

  constructor(cleanupIntervalMs: number = 60000) {
    // Cleanup expired entries every minute
    this.cleanupInterval = setInterval(() => this.cleanup(), cleanupIntervalMs);
  }

  // Set a value with optional TTL (in seconds)
  set<T>(key: string, value: T, ttl?: number): void {
    const expiresAt = ttl ? Date.now() + ttl * 1000 : null;
    this.cache.set(key, { value, expiresAt });
  }

  // Get a value
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    
    if (!entry) return null;
    
    // Check if expired
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    
    return entry.value as T;
  }

  // Check if key exists
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  // Delete a key
  delete(key: string): boolean {
    return this.cache.delete(key);
  }

  // Delete keys matching a pattern
  deletePattern(pattern: string): number {
    const regex = new RegExp(pattern.replace('*', '.*'));
    let deleted = 0;
    
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        deleted++;
      }
    }
    
    return deleted;
  }

  // Get or set (if not exists, compute and cache)
  async getOrSet<T>(
    key: string,
    factory: () => Promise<T>,
    ttl?: number
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) return cached;
    
    const value = await factory();
    this.set(key, value, ttl);
    return value;
  }

  // Increment a numeric value
  increment(key: string, by: number = 1): number {
    const current = this.get<number>(key) || 0;
    const newValue = current + by;
    this.set(key, newValue);
    return newValue;
  }

  // Decrement a numeric value
  decrement(key: string, by: number = 1): number {
    return this.increment(key, -by);
  }

  // Get multiple keys
  mget<T>(keys: string[]): (T | null)[] {
    return keys.map(key => this.get<T>(key));
  }

  // Set multiple keys
  mset(entries: Record<string, any>, ttl?: number): void {
    for (const [key, value] of Object.entries(entries)) {
      this.set(key, value, ttl);
    }
  }

  // Clear all cache
  clear(): void {
    this.cache.clear();
  }

  // Get cache size
  size(): number {
    return this.cache.size;
  }

  // Get all keys
  keys(pattern?: string): string[] {
    const allKeys = Array.from(this.cache.keys());
    
    if (!pattern) return allKeys;
    
    const regex = new RegExp(pattern.replace('*', '.*'));
    return allKeys.filter(key => regex.test(key));
  }

  // Cleanup expired entries
  private cleanup(): void {
    const now = Date.now();
    
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt && now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // Get cache statistics
  getStats(): {
    size: number;
    keys: number;
    expired: number;
  } {
    const now = Date.now();
    let expired = 0;
    
    for (const entry of this.cache.values()) {
      if (entry.expiresAt && now > entry.expiresAt) {
        expired++;
      }
    }
    
    return {
      size: this.cache.size,
      keys: this.cache.size - expired,
      expired,
    };
  }

  // Destroy cache service
  destroy(): void {
    clearInterval(this.cleanupInterval);
    this.clear();
  }
}

// Singleton instance
export const cache = new CacheService();

