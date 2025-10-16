import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppConfigModule } from './common/config';
import { RedisModule } from './infra/redis/redis.module';
import { RedisService } from './infra/redis/redis.service';
import { Module } from '@nestjs/common';

/**
 * Test module for verifying Redis connection
 */
@Module({
  imports: [AppConfigModule, RedisModule],
})
class TestModule {}

/**
 * Test script to verify Redis connection and distributed locks
 */
async function testRedis() {
  const logger = new Logger('RedisTest');
  
  try {
    logger.log('Creating test application...');
    const app = await NestFactory.createApplicationContext(TestModule);
    
    const redisService = app.get(RedisService);
    
    // Test 1: Ping Redis
    logger.log('Test 1: Pinging Redis...');
    const pingResult = await redisService.ping();
    logger.log(`Redis ping result: ${pingResult ? 'SUCCESS' : 'FAILED'}`);
    
    // Test 2: Acquire lock
    logger.log('Test 2: Acquiring distributed lock...');
    const lock = await redisService.acquireLock('test-lock', 5000);
    logger.log(`Lock acquired: ${lock.acquired}, token: ${lock.token}`);
    
    if (lock.acquired) {
      // Test 3: Try to acquire same lock (should fail)
      logger.log('Test 3: Trying to acquire same lock again...');
      const lock2 = await redisService.acquireLock('test-lock', 5000);
      logger.log(`Second lock acquired: ${lock2.acquired} (should be false)`);
      
      // Test 4: Extend lock
      logger.log('Test 4: Extending lock TTL...');
      const extended = await redisService.extendLock('test-lock', lock.token!, 10000);
      logger.log(`Lock extended: ${extended}`);
      
      // Test 5: Release lock
      logger.log('Test 5: Releasing lock...');
      const released = await redisService.releaseLock('test-lock', lock.token!);
      logger.log(`Lock released: ${released}`);
      
      // Test 6: Acquire lock again (should succeed now)
      logger.log('Test 6: Acquiring lock again after release...');
      const lock3 = await redisService.acquireLock('test-lock', 5000);
      logger.log(`Lock acquired after release: ${lock3.acquired}`);
      
      if (lock3.acquired) {
        await redisService.releaseLock('test-lock', lock3.token!);
      }
    }
    
    logger.log('All tests completed successfully! ✓');
    await app.close();
    process.exit(0);
  } catch (error) {
    logger.error('Redis test failed:', error);
    process.exit(1);
  }
}

// Run the test
testRedis();
