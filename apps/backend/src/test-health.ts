import { NestFactory } from '@nestjs/core';
import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfigModule } from './common/config';
import { RedisModule } from './infra/redis/redis.module';
import { HealthModule } from './health/health.module';
import { dataSourceOptions } from './database/datasource';

/**
 * Minimal test module for health endpoint
 */
@Module({
  imports: [
    AppConfigModule,
    TypeOrmModule.forRoot(dataSourceOptions),
    RedisModule,
    HealthModule,
  ],
})
class TestAppModule {}

/**
 * Test the health endpoint with Redis integration
 */
async function testHealth() {
  const logger = new Logger('HealthTest');
  
  try {
    logger.log('Creating test application...');
    const app = await NestFactory.create(TestAppModule, { logger: ['log', 'error'] });
    
    await app.init();
    
    // Get the health controller
    const healthController = app.get('HealthController');
    
    logger.log('Calling health check endpoint...');
    const result = await healthController.check();
    
    logger.log('Health check result:');
    console.log(JSON.stringify(result, null, 2));
    
    if (result.redis?.connected) {
      logger.log('✓ Redis connection verified in health check');
    } else {
      logger.error('✗ Redis not connected in health check');
    }
    
    if (result.database?.connected) {
      logger.log('✓ Database connection verified in health check');
    } else {
      logger.error('✗ Database not connected in health check');
    }
    
    if (result.status === 'ok') {
      logger.log('✓ Overall health status: OK');
    } else {
      logger.warn(`⚠ Overall health status: ${result.status}`);
    }
    
    await app.close();
    process.exit(result.status === 'ok' ? 0 : 1);
  } catch (error) {
    logger.error('Health test failed:', error);
    process.exit(1);
  }
}

// Run the test
testHealth();
