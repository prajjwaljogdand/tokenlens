import { createClient, RedisClientType } from "redis";
import { env } from "../config/env";

type CachedEntry = {
  value: string;
  expiresAt?: number;
};

class CacheService {
  private redisClient: RedisClientType | null = null;
  private ready = false;
  private memoryCache = new Map<string, CachedEntry>();

  public async connect(): Promise<void> {
    if (this.redisClient || !env.REDIS_URL) {
      return;
    }

    try {
      this.redisClient = createClient({ url: env.REDIS_URL });
      this.redisClient.on("error", () => {
        this.ready = false;
      });
      await this.redisClient.connect();
      this.ready = this.redisClient.isReady;
    } catch {
      this.ready = false;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.redisClient && this.redisClient.isOpen) {
      await this.redisClient.quit();
    }
    this.ready = false;
    this.redisClient = null;
  }

  public async getJson<T>(key: string): Promise<T | null> {
    if (this.ready && this.redisClient) {
      const value = await this.redisClient.get(key);
      return value ? (JSON.parse(value) as T) : null;
    }

    const existing = this.memoryCache.get(key);
    if (!existing) {
      return null;
    }
    if (existing.expiresAt && existing.expiresAt < Date.now()) {
      this.memoryCache.delete(key);
      return null;
    }
    return JSON.parse(existing.value) as T;
  }

  public async setJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    const serialized = JSON.stringify(value);

    if (this.ready && this.redisClient) {
      await this.redisClient.set(key, serialized, { EX: ttlSeconds });
      return;
    }

    this.memoryCache.set(key, {
      value: serialized,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  }
}

export const cacheService = new CacheService();
