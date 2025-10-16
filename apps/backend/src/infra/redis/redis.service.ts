import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { AppConfigService } from '../../common/config';

/**
 * Distributed lock result
 */
export interface LockResult {
  acquired: boolean;
  token?: string;
}

/**
 * Redis service providing ioredis client and distributed lock helper
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private readonly config: AppConfigService) {
    const redisUrl = this.config.redisUrl;
    
    if (!redisUrl) {
      throw new Error('REDIS_URL is not configured');
    }

    this.client = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: false,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    this.client.on('connect', () => {
      this.logger.log('Redis client connected');
    });

    this.client.on('ready', () => {
      this.logger.log('Redis client ready');
    });

    this.client.on('error', (error: Error) => {
      this.logger.error('Redis client error:', error);
    });

    this.client.on('close', () => {
      this.logger.warn('Redis client connection closed');
    });

    this.client.on('reconnecting', () => {
      this.logger.log('Redis client reconnecting');
    });
  }

  /**
   * Get the Redis client instance
   */
  getClient(): Redis {
    return this.client;
  }

  /**
   * Ping Redis to check connectivity
   */
  async ping(): Promise<boolean> {
    try {
      const result = await this.client.ping();
      return result === 'PONG';
    } catch (error) {
      this.logger.error('Redis ping failed:', error);
      return false;
    }
  }

  /**
   * Acquire a distributed lock using SET NX with expiry
   * 
   * @param key - Lock key
   * @param ttlMs - Time to live in milliseconds (default: 30000ms = 30s)
   * @param token - Unique token for this lock (default: random UUID)
   * @returns LockResult with acquired status and token
   * 
   * @example
   * ```typescript
   * const lock = await redisService.acquireLock('payment:123', 10000);
   * if (lock.acquired) {
   *   try {
   *     // Do work
   *   } finally {
   *     await redisService.releaseLock('payment:123', lock.token!);
   *   }
   * }
   * ```
   */
  async acquireLock(
    key: string,
    ttlMs: number = 30000,
    token?: string,
  ): Promise<LockResult> {
    const lockToken = token || this.generateToken();
    const lockKey = `lock:${key}`;

    try {
      // SET NX EX - set if not exists with expiry
      const result = await this.client.set(
        lockKey,
        lockToken,
        'PX',
        ttlMs,
        'NX',
      );

      if (result === 'OK') {
        this.logger.debug(`Lock acquired: ${lockKey}`);
        return { acquired: true, token: lockToken };
      }

      return { acquired: false };
    } catch (error) {
      this.logger.error(`Failed to acquire lock ${lockKey}:`, error);
      return { acquired: false };
    }
  }

  /**
   * Release a distributed lock
   * Only releases if the token matches (prevents releasing someone else's lock)
   * 
   * @param key - Lock key
   * @param token - Token that was returned when acquiring the lock
   * @returns true if lock was released, false otherwise
   */
  async releaseLock(key: string, token: string): Promise<boolean> {
    const lockKey = `lock:${key}`;

    try {
      // Lua script to atomically check token and delete
      const script = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;

      const result = await this.client.eval(script, 1, lockKey, token);

      if (result === 1) {
        this.logger.debug(`Lock released: ${lockKey}`);
        return true;
      }

      this.logger.warn(`Failed to release lock ${lockKey}: token mismatch`);
      return false;
    } catch (error) {
      this.logger.error(`Failed to release lock ${lockKey}:`, error);
      return false;
    }
  }

  /**
   * Extend the TTL of an existing lock
   * Only extends if the token matches
   * 
   * @param key - Lock key
   * @param token - Token that was returned when acquiring the lock
   * @param ttlMs - Additional time to live in milliseconds
   * @returns true if TTL was extended, false otherwise
   */
  async extendLock(
    key: string,
    token: string,
    ttlMs: number,
  ): Promise<boolean> {
    const lockKey = `lock:${key}`;

    try {
      // Lua script to atomically check token and extend TTL
      const script = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("pexpire", KEYS[1], ARGV[2])
        else
          return 0
        end
      `;

      const result = await this.client.eval(
        script,
        1,
        lockKey,
        token,
        ttlMs.toString(),
      );

      if (result === 1) {
        this.logger.debug(`Lock extended: ${lockKey}`);
        return true;
      }

      return false;
    } catch (error) {
      this.logger.error(`Failed to extend lock ${lockKey}:`, error);
      return false;
    }
  }

  /**
   * Generate a random token for locks
   */
  private generateToken(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }

  /**
   * Cleanup on module destroy
   */
  async onModuleDestroy() {
    this.logger.log('Disconnecting Redis client');
    await this.client.quit();
  }
}
