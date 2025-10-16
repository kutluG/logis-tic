import { config } from 'dotenv';
import { DataSource, DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

// Load environment variables
config();

/**
 * TypeORM DataSource configuration
 * Used for both application runtime and CLI migrations
 */
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: process.env.DATABASE_URL,
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432', 10),
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'logistic_dev',
  
  // Entity and migration paths
  entities: [__dirname + '/entities/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  
  // Naming strategy: snake_case for tables and columns
  namingStrategy: new SnakeNamingStrategy(),
  
  // Migration settings
  migrationsTableName: 'typeorm_migrations',
  migrationsRun: false, // Don't run migrations automatically
  
  // Schema synchronization (NEVER use in production)
  synchronize: false,
  
  // Logging
  logging: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  logger: 'advanced-console',
  
  // Connection pool
  poolSize: parseInt(process.env.DATABASE_POOL_SIZE || '10', 10),
  
  // SSL configuration
  ssl: process.env.DATABASE_SSL === 'true' ? {
    rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false',
  } : false,
  
  // Extra options
  extra: {
    max: parseInt(process.env.DATABASE_POOL_SIZE || '10', 10),
    connectionTimeoutMillis: 5000,
  },
};

/**
 * DataSource instance for TypeORM CLI
 */
const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
