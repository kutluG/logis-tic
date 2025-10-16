import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AppConfigModule, AppConfigService } from '../common/config';
import { QUEUE_NAMES, QUEUE_DEFAULT_CONFIG } from './queues';
import { BidsExpiryProcessor } from './processors/bids-expiry.processor';
import { PaymentsReauthProcessor } from './processors/payments-reauth.processor';
import { PayoutBatchProcessor } from './processors/payout-batch.processor';

/**
 * Jobs module - configures BullMQ queues and processors
 */
@Module({
  imports: [
    // Register BullMQ with Redis connection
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
        defaultJobOptions: QUEUE_DEFAULT_CONFIG,
      }),
    }),
    
    // Register all queues
    BullModule.registerQueue(
      {
        name: QUEUE_NAMES.BIDS_EXPIRY,
        defaultJobOptions: QUEUE_DEFAULT_CONFIG,
      },
      {
        name: QUEUE_NAMES.PAYMENTS_REAUTH,
        defaultJobOptions: QUEUE_DEFAULT_CONFIG,
      },
      {
        name: QUEUE_NAMES.PAYOUT_BATCH,
        defaultJobOptions: QUEUE_DEFAULT_CONFIG,
      },
    ),
  ],
  providers: [
    // Register all processors
    BidsExpiryProcessor,
    PaymentsReauthProcessor,
    PayoutBatchProcessor,
  ],
  exports: [BullModule],
})
export class JobsModule {}
