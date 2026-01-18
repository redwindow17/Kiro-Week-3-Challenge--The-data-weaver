import type { CacheEntry } from '@/types';

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export class CacheService {
  private prefix: string;

  constructor(prefix: string = 'lunar-dashboard') {
    this.prefix = prefix;
  }

  private getKey(key: string): string {
    return `${this.prefix}:${key}`;
  }

  /**
   * Gets a cached entry if it exists and is not expired
   */
  get<T>(key: string): T | null {
    try {
      const stored = localStorage.getItem(this.getKey(key));
      if (!stored) return null;

      const entry: CacheEntry<T> = JSON.parse(stored);
      
      if (this.isExpired(entry)) {
        this.remove(key);
        return null;
      }

      return entry.data;
    } catch {
      return null;
    }
  }

  /**
   * Gets the raw cache entry including metadata
   */
  getEntry<T>(key: string): CacheEntry<T> | null {
    try {
      const stored = localStorage.getItem(this.getKey(key));
      if (!stored) return null;

      return JSON.parse(stored);
    } catch {
      return null;
    }
  }

  /**
   * Sets a cache entry with optional TTL
   */
  set<T>(key: string, data: T, ttlMs: number = DEFAULT_TTL_MS): void {
    const now = Date.now();
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiresAt: now + ttlMs,
    };

    try {
      localStorage.setItem(this.getKey(key), JSON.stringify(entry));
    } catch (error) {
      // Handle quota exceeded or other storage errors
      console.warn('Cache storage failed:', error);
    }
  }

  /**
   * Removes a specific cache entry
   */
  remove(key: string): void {
    localStorage.removeItem(this.getKey(key));
  }

  /**
   * Clears all cache entries with this service's prefix
   */
  clear(): void {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(this.prefix)) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => localStorage.removeItem(key));
  }

  /**
   * Checks if a cache entry is expired
   */
  isExpired(entry: CacheEntry<unknown>): boolean {
    return Date.now() > entry.expiresAt;
  }

  /**
   * Generates a cache key for stock data
   */
  static stockKey(ticker: string, startDate: string, endDate: string): string {
    return `stock:${ticker}:${startDate}:${endDate}`;
  }

  /**
   * Generates a cache key for lunar data
   */
  static lunarKey(startDate: string, endDate: string): string {
    return `lunar:${startDate}:${endDate}`;
  }
}

// Default singleton instance
export const cacheService = new CacheService();
