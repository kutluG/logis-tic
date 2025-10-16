import { z } from 'zod';

/**
 * Helper for boolean string transformation
 */
const booleanString = () => z.string().transform((v) => v === 'true');

/**
 * Helper for number string transformation with validation
 */
const numberString = (min?: number, max?: number) => {
  let schema = z.string().transform(Number);
  if (min !== undefined) {
    schema = schema.refine((v) => v >= min, { message: `Must be >= ${min}` }) as any;
  }
  if (max !== undefined) {
    schema = schema.refine((v) => v <= max, { message: `Must be <= ${max}` }) as any;
  }
  return schema;
};

/**
 * Application configuration schema
 */
const AppConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: numberString(1, 65535).default('3000'),
  API_PREFIX: z.string().default('api/v1'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  SWAGGER_ENABLED: booleanString().default('true'),
});

/**
 * Database configuration schema
 */
const DatabaseConfigSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  DATABASE_HOST: z.string().min(1, 'Database host is required').default('localhost'),
  DATABASE_PORT: numberString(1, 65535).default('5432'),
  DATABASE_USER: z.string().min(1, 'Database user is required').default('postgres'),
  DATABASE_PASSWORD: z.string().min(1, 'Database password is required').default('postgres'),
  DATABASE_NAME: z.string().min(1, 'Database name is required').default('logistic_db'),
  DATABASE_SSL: booleanString().default('false'),
  DATABASE_SSL_REJECT_UNAUTHORIZED: booleanString().default('true'),
  DATABASE_POOL_SIZE: numberString(1, 100).default('10'),
});

/**
 * Redis configuration schema
 */
const RedisConfigSchema = z.object({
  REDIS_URL: z.string()
    .refine((v) => v.startsWith('redis://') || v.startsWith('rediss://'), {
      message: 'Redis URL must start with redis:// or rediss://',
    })
    .default('redis://localhost:6379'),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_TLS: booleanString().default('false'),
});

/**
 * S3/Object Storage configuration schema
 */
const S3ConfigSchemaBase = z.object({
  S3_ENDPOINT: z.string().url().optional(),
  S3_REGION: z.string().min(1, 'S3 region is required').default('us-east-1'),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_BUCKET: z.string().min(1, 'S3 bucket name is required').default('logistic-storage'),
  S3_FORCE_PATH_STYLE: booleanString().default('false'),
});

/**
 * Security configuration schema (CORS, Rate Limiting, etc.)
 */
const SecurityConfigSchema = z.object({
  // CORS
  CORS_ORIGIN: z.string().default('*'), // Deprecated
  CORS_ORIGINS: z.string()
    .default('*')
    .transform((v) => v.split(',').map((origin) => origin.trim()).filter(Boolean)),
  
  // Rate Limiting
  RATE_LIMIT_TTL: numberString(1000).default('900000'), // Min 1 second
  RATE_LIMIT_MAX: numberString(1).default('100'),
  RATE_LIMIT_SKIP_HEALTH: booleanString().default('true'),
  RATE_LIMIT_SKIP_DOCS: booleanString().default('true'),
});

/**
 * Authentication & Authorization configuration schema
 */
const AuthConfigSchema = z.object({
  // JWT Access Token
  JWT_ACCESS_SECRET: z.string()
    .min(32, 'JWT access secret must be at least 32 characters')
    .describe('Secret key for signing access JWT tokens'),
  JWT_ACCESS_TTL: z.string()
    .regex(/^\d+[smhd]$/, 'JWT access TTL must be in format: 15m, 1h, etc.')
    .default('15m'),
  
  // JWT Refresh Token
  JWT_REFRESH_SECRET: z.string()
    .min(32, 'JWT refresh secret must be at least 32 characters')
    .describe('Secret key for signing refresh JWT tokens'),
  JWT_REFRESH_TTL: z.string()
    .regex(/^\d+[smhd]$/, 'JWT refresh TTL must be in format: 7d, 30d, etc.')
    .default('7d'),
  
  // JWT Common
  JWT_ISSUER: z.string().default('lojistik-auth'),
  JWT_AUDIENCE: z.string().default('lojistik-app'),
  
  // Argon2id Password Hashing
  PASSWORD_HASH_MEMORY: numberString(19456).default('19456'), // Min 19MB
  PASSWORD_HASH_TIME_COST: numberString(2).default('2'),
  PASSWORD_HASH_PARALLELISM: numberString(1).default('1'),
  
  // Throttler (Rate Limiting)
  THROTTLE_TTL: numberString(1).default('60'), // seconds
  THROTTLE_LIMIT: numberString(1).default('100'),
  
  // Legacy support (deprecated)
  JWT_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().optional(),
  BCRYPT_ROUNDS: numberString(8, 15).optional(),
  REFRESH_TOKEN_EXPIRES_IN: z.string().optional(),
});

/**
 * Combined configuration schema
 */
const BaseConfigSchema = AppConfigSchema
  .merge(DatabaseConfigSchema)
  .merge(RedisConfigSchema)
  .merge(S3ConfigSchemaBase)
  .merge(SecurityConfigSchema)
  .merge(AuthConfigSchema);

export const ConfigSchema = BaseConfigSchema.refine(
  (data) => {
    // If using custom endpoint (MinIO), require access key and secret
    if (data.S3_ENDPOINT && (!data.S3_ACCESS_KEY || !data.S3_SECRET_KEY)) {
      return false;
    }
    return true;
  },
  {
    message: 'S3_ACCESS_KEY and S3_SECRET_KEY are required when using custom S3_ENDPOINT',
  },
);

export type Config = z.infer<typeof BaseConfigSchema>;

/**
 * Typed configuration objects grouped by domain
 */
export type AppConfig = z.infer<typeof AppConfigSchema>;
export type DatabaseConfig = z.infer<typeof DatabaseConfigSchema>;
export type RedisConfig = z.infer<typeof RedisConfigSchema>;
export type S3Config = z.infer<typeof S3ConfigSchemaBase>;
export type SecurityConfig = z.infer<typeof SecurityConfigSchema>;
export type AuthConfig = z.infer<typeof AuthConfigSchema>;

/**
 * Critical configuration keys that are required in production
 */
const PRODUCTION_REQUIRED_SECRETS = [
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'DATABASE_PASSWORD',
  'S3_ACCESS_KEY',
  'S3_SECRET_KEY',
] as const;

/**
 * Validate and parse environment variables with enhanced error reporting
 */
export function validateConfig(): Config {
  const env = process.env.NODE_ENV || 'development';
  
  try {
    const config = ConfigSchema.parse(process.env);
    
    // Additional validation for production
    if (env === 'production') {
      const missingSecrets: string[] = [];
      
      for (const key of PRODUCTION_REQUIRED_SECRETS) {
        const value = process.env[key];
        if (!value || value === 'change-me' || value.includes('example') || value.length < 8) {
          missingSecrets.push(key);
        }
      }
      
      if (missingSecrets.length > 0) {
        throw new Error(
          `❌ Production environment requires secure values for: ${missingSecrets.join(', ')}\n` +
          `   These values must be set via environment variables or secrets management.`,
        );
      }
      
      // Warn about default database password
      if (config.DATABASE_PASSWORD === 'postgres') {
        console.warn(
          '⚠️  WARNING: Using default database password in production! ' +
          'Set DATABASE_PASSWORD to a secure value.',
        );
      }
    }
    
    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map((err) => {
        const path = err.path.join('.');
        const message = err.message;
        
        // Mask sensitive values in error messages
        const isSensitive = path.toLowerCase().includes('password') || 
                           path.toLowerCase().includes('secret') || 
                           path.toLowerCase().includes('key');
        
        if (isSensitive && process.env[path]) {
          return `${path}: ${message} (value provided but invalid)`;
        }
        
        return `${path}: ${message}`;
      });
      
      const errorMessage = [
        '❌ Configuration validation failed!',
        '',
        'The following environment variables have issues:',
        ...errors.map((e) => `  - ${e}`),
        '',
        '📝 Please check your .env file or environment variables.',
        '📚 See docs/configuration.md for details.',
      ].join('\n');
      
      throw new Error(errorMessage);
    }
    throw error;
  }
}

/**
 * Get a subset of config for a specific domain
 */
export function getAppConfig(config: Config): AppConfig {
  return {
    NODE_ENV: config.NODE_ENV,
    PORT: config.PORT,
    API_PREFIX: config.API_PREFIX,
    LOG_LEVEL: config.LOG_LEVEL,
    SWAGGER_ENABLED: config.SWAGGER_ENABLED,
  };
}

export function getDatabaseConfig(config: Config): DatabaseConfig {
  return {
    DATABASE_URL: config.DATABASE_URL,
    DATABASE_HOST: config.DATABASE_HOST,
    DATABASE_PORT: config.DATABASE_PORT,
    DATABASE_USER: config.DATABASE_USER,
    DATABASE_PASSWORD: config.DATABASE_PASSWORD,
    DATABASE_NAME: config.DATABASE_NAME,
    DATABASE_SSL: config.DATABASE_SSL,
    DATABASE_SSL_REJECT_UNAUTHORIZED: config.DATABASE_SSL_REJECT_UNAUTHORIZED,
    DATABASE_POOL_SIZE: config.DATABASE_POOL_SIZE,
  };
}

export function getRedisConfig(config: Config): RedisConfig {
  return {
    REDIS_URL: config.REDIS_URL,
    REDIS_PASSWORD: config.REDIS_PASSWORD,
    REDIS_TLS: config.REDIS_TLS,
  };
}

export function getS3Config(config: Config): S3Config {
  return {
    S3_ENDPOINT: config.S3_ENDPOINT,
    S3_REGION: config.S3_REGION,
    S3_ACCESS_KEY: config.S3_ACCESS_KEY,
    S3_SECRET_KEY: config.S3_SECRET_KEY,
    S3_BUCKET: config.S3_BUCKET,
    S3_FORCE_PATH_STYLE: config.S3_FORCE_PATH_STYLE,
  };
}

export function getSecurityConfig(config: Config): SecurityConfig {
  return {
    CORS_ORIGIN: config.CORS_ORIGIN,
    CORS_ORIGINS: config.CORS_ORIGINS,
    RATE_LIMIT_TTL: config.RATE_LIMIT_TTL,
    RATE_LIMIT_MAX: config.RATE_LIMIT_MAX,
    RATE_LIMIT_SKIP_HEALTH: config.RATE_LIMIT_SKIP_HEALTH,
    RATE_LIMIT_SKIP_DOCS: config.RATE_LIMIT_SKIP_DOCS,
  };
}

export function getAuthConfig(config: Config): AuthConfig {
  return {
    JWT_ACCESS_SECRET: config.JWT_ACCESS_SECRET,
    JWT_ACCESS_TTL: config.JWT_ACCESS_TTL,
    JWT_REFRESH_SECRET: config.JWT_REFRESH_SECRET,
    JWT_REFRESH_TTL: config.JWT_REFRESH_TTL,
    JWT_ISSUER: config.JWT_ISSUER,
    JWT_AUDIENCE: config.JWT_AUDIENCE,
    PASSWORD_HASH_MEMORY: config.PASSWORD_HASH_MEMORY,
    PASSWORD_HASH_TIME_COST: config.PASSWORD_HASH_TIME_COST,
    PASSWORD_HASH_PARALLELISM: config.PASSWORD_HASH_PARALLELISM,
    THROTTLE_TTL: config.THROTTLE_TTL,
    THROTTLE_LIMIT: config.THROTTLE_LIMIT,
    JWT_SECRET: config.JWT_SECRET,
    JWT_EXPIRES_IN: config.JWT_EXPIRES_IN,
    BCRYPT_ROUNDS: config.BCRYPT_ROUNDS,
    REFRESH_TOKEN_EXPIRES_IN: config.REFRESH_TOKEN_EXPIRES_IN,
  };
}
