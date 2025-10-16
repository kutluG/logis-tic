import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  AppConfig,
  DatabaseConfig,
  RedisConfig,
  S3Config,
  SecurityConfig,
  AuthConfig,
} from './config.schema';

/**
 * Typed configuration service with grouped config objects
 * 
 * This service provides both individual getters and grouped config objects
 * for better organization and type safety.
 * 
 * @example
 * ```typescript
 * // Get grouped configs
 * const dbConfig = this.appConfigService.database;
 * const { host, port, name } = dbConfig;
 * 
 * // Or use individual getters (legacy)
 * const host = this.appConfigService.databaseHost;
 * ```
 */
@Injectable()
export class AppConfigService {
  constructor(private configService: ConfigService) {}

  // ==================== Grouped Config Objects ====================

  /**
   * Application configuration (server, environment, API)
   */
  get app(): AppConfig {
    return {
      NODE_ENV: this.nodeEnv,
      PORT: this.port,
      API_PREFIX: this.apiPrefix,
      LOG_LEVEL: this.logLevel,
      SWAGGER_ENABLED: this.swaggerEnabled,
    };
  }

  /**
   * Database configuration (PostgreSQL)
   */
  get database(): DatabaseConfig {
    return {
      DATABASE_URL: this.databaseUrl,
      DATABASE_HOST: this.databaseHost,
      DATABASE_PORT: this.databasePort,
      DATABASE_USER: this.databaseUser,
      DATABASE_PASSWORD: this.databasePassword,
      DATABASE_NAME: this.databaseName,
      DATABASE_SSL: this.databaseSsl,
      DATABASE_SSL_REJECT_UNAUTHORIZED: this.databaseSslRejectUnauthorized,
      DATABASE_POOL_SIZE: this.databasePoolSize,
    };
  }

  /**
   * Redis configuration (cache, sessions, queues)
   */
  get redis(): RedisConfig {
    return {
      REDIS_URL: this.redisUrl,
      REDIS_PASSWORD: this.redisPassword,
      REDIS_TLS: this.redisTls,
    };
  }

  /**
   * S3/Object Storage configuration (MinIO, AWS S3)
   */
  get s3(): S3Config {
    return {
      S3_ENDPOINT: this.s3Endpoint,
      S3_REGION: this.s3Region,
      S3_ACCESS_KEY: this.s3AccessKey,
      S3_SECRET_KEY: this.s3SecretKey,
      S3_BUCKET: this.s3Bucket,
      S3_FORCE_PATH_STYLE: this.s3ForcePathStyle,
    };
  }

  /**
   * Security configuration (CORS, rate limiting)
   */
  get security(): SecurityConfig {
    return {
      CORS_ORIGIN: this.corsOrigin,
      CORS_ORIGINS: this.corsOrigins,
      RATE_LIMIT_TTL: this.rateLimitTtl,
      RATE_LIMIT_MAX: this.rateLimitMax,
      RATE_LIMIT_SKIP_HEALTH: this.rateLimitSkipHealth,
      RATE_LIMIT_SKIP_DOCS: this.rateLimitSkipDocs,
    };
  }

  /**
   * Authentication & Authorization configuration (JWT, bcrypt)
   */
  get auth(): AuthConfig {
    return {
      JWT_SECRET: this.jwtSecret,
      JWT_EXPIRES_IN: this.jwtExpiresIn,
      BCRYPT_ROUNDS: this.bcryptRounds,
      REFRESH_TOKEN_EXPIRES_IN: this.refreshTokenExpiresIn,
    };
  }

  // ==================== Individual Getters (Legacy) ====================
  // These are kept for backward compatibility and convenience

  // Application
  get nodeEnv(): 'development' | 'production' | 'test' {
    return (this.configService.get<string>('NODE_ENV') || 'development') as 'development' | 'production' | 'test';
  }

  get port(): number {
    return this.configService.get<number>('PORT') || 3000;
  }

  get apiPrefix(): string {
    return this.configService.get<string>('API_PREFIX') || 'api/v1';
  }

  get logLevel(): 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' {
    return (this.configService.get<string>('LOG_LEVEL') || 'info') as 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace';
  }

  get swaggerEnabled(): boolean {
    return this.configService.get<boolean>('SWAGGER_ENABLED') !== false;
  }

  // CORS & Security
  get corsOrigin(): string {
    return this.configService.get<string>('CORS_ORIGIN') || '*';
  }

  get corsOrigins(): string[] {
    return this.configService.get<string[]>('CORS_ORIGINS') || ['*'];
  }

  get rateLimitTtl(): number {
    return this.configService.get<number>('RATE_LIMIT_TTL') || 900000; // 15 minutes
  }

  get rateLimitMax(): number {
    return this.configService.get<number>('RATE_LIMIT_MAX') || 100;
  }

  get rateLimitSkipHealth(): boolean {
    return this.configService.get<boolean>('RATE_LIMIT_SKIP_HEALTH') !== false;
  }

  get rateLimitSkipDocs(): boolean {
    return this.configService.get<boolean>('RATE_LIMIT_SKIP_DOCS') !== false;
  }

  // Database config
  get databaseUrl(): string | undefined {
    return this.configService.get<string>('DATABASE_URL');
  }

  get databaseHost(): string {
    return this.configService.get<string>('DATABASE_HOST') || 'localhost';
  }

  get databasePort(): number {
    return this.configService.get<number>('DATABASE_PORT') || 5432;
  }

  get databaseUser(): string {
    return this.configService.get<string>('DATABASE_USER') || 'postgres';
  }

  get databasePassword(): string {
    return this.configService.get<string>('DATABASE_PASSWORD') || 'postgres';
  }

  get databaseName(): string {
    return this.configService.get<string>('DATABASE_NAME') || 'logistic_db';
  }

  get databaseSsl(): boolean {
    return this.configService.get<boolean>('DATABASE_SSL') === true;
  }

  get databaseSslRejectUnauthorized(): boolean {
    return this.configService.get<boolean>('DATABASE_SSL_REJECT_UNAUTHORIZED') !== false;
  }

  get databasePoolSize(): number {
    return this.configService.get<number>('DATABASE_POOL_SIZE') || 10;
  }

  // Redis config
  get redisUrl(): string {
    return this.configService.get<string>('REDIS_URL') || 'redis://localhost:6379';
  }

  get redisPassword(): string | undefined {
    return this.configService.get<string>('REDIS_PASSWORD');
  }

  get redisTls(): boolean {
    return this.configService.get<boolean>('REDIS_TLS') === true;
  }

  // S3/Object Storage config
  get s3Endpoint(): string | undefined {
    return this.configService.get<string>('S3_ENDPOINT');
  }

  get s3Region(): string {
    return this.configService.get<string>('S3_REGION') || 'us-east-1';
  }

  get s3AccessKey(): string | undefined {
    return this.configService.get<string>('S3_ACCESS_KEY');
  }

  get s3SecretKey(): string | undefined {
    return this.configService.get<string>('S3_SECRET_KEY');
  }

  get s3Bucket(): string {
    return this.configService.get<string>('S3_BUCKET') || 'logistic-storage';
  }

  get s3ForcePathStyle(): boolean {
    return this.configService.get<boolean>('S3_FORCE_PATH_STYLE') === true;
  }

  // Auth config
  get jwtAccessSecret(): string {
    return this.configService.get<string>('JWT_ACCESS_SECRET') || '';
  }

  get jwtAccessTtl(): string {
    return this.configService.get<string>('JWT_ACCESS_TTL') || '15m';
  }

  get jwtRefreshSecret(): string {
    return this.configService.get<string>('JWT_REFRESH_SECRET') || '';
  }

  get jwtRefreshTtl(): string {
    return this.configService.get<string>('JWT_REFRESH_TTL') || '7d';
  }

  get jwtIssuer(): string {
    return this.configService.get<string>('JWT_ISSUER') || 'lojistik-auth';
  }

  get jwtAudience(): string {
    return this.configService.get<string>('JWT_AUDIENCE') || 'lojistik-app';
  }

  get passwordHashMemory(): number {
    return this.configService.get<number>('PASSWORD_HASH_MEMORY') || 19456;
  }

  get passwordHashTimeCost(): number {
    return this.configService.get<number>('PASSWORD_HASH_TIME_COST') || 2;
  }

  get passwordHashParallelism(): number {
    return this.configService.get<number>('PASSWORD_HASH_PARALLELISM') || 1;
  }

  get throttleTtl(): number {
    return this.configService.get<number>('THROTTLE_TTL') || 60;
  }

  get throttleLimit(): number {
    return this.configService.get<number>('THROTTLE_LIMIT') || 100;
  }

  // Legacy auth config (deprecated)
  get jwtSecret(): string {
    return this.configService.get<string>('JWT_SECRET') || '';
  }

  get jwtExpiresIn(): string {
    return this.configService.get<string>('JWT_EXPIRES_IN') || '7d';
  }

  get bcryptRounds(): number {
    return this.configService.get<number>('BCRYPT_ROUNDS') || 10;
  }

  get refreshTokenExpiresIn(): string {
    return this.configService.get<string>('REFRESH_TOKEN_EXPIRES_IN') || '30d';
  }

  // Environment checks
  get isDevelopment(): boolean {
    return this.nodeEnv === 'development';
  }

  get isProduction(): boolean {
    return this.nodeEnv === 'production';
  }

  get isTest(): boolean {
    return this.nodeEnv === 'test';
  }
}
