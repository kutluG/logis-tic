import { NestFactory } from '@nestjs/core';
import { Logger, Module } from '@nestjs/common';
import { BullModule, InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { AppConfigModule, AppConfigService } from './common/config';
import { QUEUE_NAMES } from './jobs/queues';

/**
 * Test service to verify queue injection
 */
class QueueTestService {
  constructor(
    @InjectQueue(QUEUE_NAMES.BIDS_EXPIRY) 
    private bidsExpiryQueue: Queue,
    @InjectQueue(QUEUE_NAMES.PAYMENTS_REAUTH) 
    private paymentsReauthQueue: Queue,
    @InjectQueue(QUEUE_NAMES.PAYOUT_BATCH) 
    private payoutBatchQueue: Queue,
  ) {}

  async testQueues() {
    const queues = [
      { name: QUEUE_NAMES.BIDS_EXPIRY, queue: this.bidsExpiryQueue },
      { name: QUEUE_NAMES.PAYMENTS_REAUTH, queue: this.paymentsReauthQueue },
      { name: QUEUE_NAMES.PAYOUT_BATCH, queue: this.payoutBatchQueue },
    ];

    for (const { name, queue } of queues) {
      const jobCounts = await queue.getJobCounts();
      console.log(`Queue: ${name}`, jobCounts);
    }

    return true;
  }
}

/**
 * Test module for verifying BullMQ queues
 */
@Module({
  imports: [
    AppConfigModule,
    BullModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        connection: {
          host: config.redisUrl.includes('://') 
            ? new URL(config.redisUrl).hostname 
            : config.redisUrl.split(':')[0],
          port: config.redisUrl.includes('://') 
            ? parseInt(new URL(config.redisUrl).port || '6379', 10)
            : parseInt(config.redisUrl.split(':')[1] || '6379', 10),
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.BIDS_EXPIRY },
      { name: QUEUE_NAMES.PAYMENTS_REAUTH },
      { name: QUEUE_NAMES.PAYOUT_BATCH },
    ),
  ],
  providers: [QueueTestService],
})
class TestModule {}

/**
 * Test script to verify BullMQ queues are registered
 */
async function testQueues() {
  const logger = new Logger('QueuesTest');
  
  try {
    logger.log('Creating test application...');
    const app = await NestFactory.createApplicationContext(TestModule);
    
    const testService = app.get(QueueTestService);
    
    logger.log('Testing queue registration...');
    await testService.testQueues();
    
    logger.log('All queues registered successfully! ✓');
    await app.close();
    process.exit(0);
  } catch (error) {
    logger.error('Queue test failed:', error);
    process.exit(1);
  }
}

// Run the test
testQueues();
