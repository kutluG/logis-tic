# Redis Integration and BullMQ Job Infrastructure

This directory contains Redis integration and background job processing infrastructure for the logistics platform.

## Overview

- **Redis Service**: Provides ioredis client and distributed lock helper
- **BullMQ Queues**: Three job queues for time-based tasks and retries
- **Processors**: Empty processors ready for business logic implementation

## Architecture

### Redis Module (`infra/redis/`)

**redis.service.ts**
- Provides ioredis client instance
- Distributed lock helper with SET NX and expiry
- Connection health monitoring
- Automatic reconnection handling

**Distributed Lock Usage**
```typescript
const lock = await redisService.acquireLock('payment:123', 10000);
if (lock.acquired) {
  try {
    // Critical section - do work
  } finally {
    await redisService.releaseLock('payment:123', lock.token!);
  }
}
```

### BullMQ Queues (`jobs/`)

Three queues configured with global retry/backoff defaults:

1. **bids-expiry**: Handle expired bids (concurrency: 5)
2. **payments-reauth**: Re-authenticate payment methods (concurrency: 3)
3. **payout-batch**: Process payout batches (concurrency: 2)

**Queue Configuration**
- Retry attempts: 3
- Backoff: Exponential starting at 2 seconds
- Completed jobs retained for 24 hours
- Failed jobs retained for 7 days

### Processors

All processors extend `WorkerHost` from `@nestjs/bullmq`:
- `BidsExpiryProcessor`: Process expired bids
- `PaymentsReauthProcessor`: Handle payment re-authentication
- `PayoutBatchProcessor`: Process payout batches

## Configuration

Add to `.env`:
```env
REDIS_URL=redis://localhost:6379
```

## Health Check

The `/health` endpoint includes Redis connectivity:
```json
{
  "status": "ok",
  "redis": {
    "connected": true
  }
}
```

## Usage Examples

### Adding Jobs to Queue

```typescript
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE_NAMES } from './jobs/queues';

export class BidsService {
  constructor(
    @InjectQueue(QUEUE_NAMES.BIDS_EXPIRY) 
    private bidsExpiryQueue: Queue,
  ) {}

  async scheduleBidExpiry(bidId: string, expiresAt: Date) {
    await this.bidsExpiryQueue.add('expire-bid', {
      bidId,
      expiresAt,
    }, {
      delay: expiresAt.getTime() - Date.now(),
    });
  }
}
```

### Using Distributed Locks

```typescript
export class PaymentService {
  constructor(private redisService: RedisService) {}

  async processPayment(paymentId: string) {
    const lock = await this.redisService.acquireLock(
      `payment:${paymentId}`,
      30000, // 30 second TTL
    );

    if (!lock.acquired) {
      throw new Error('Payment is already being processed');
    }

    try {
      // Process payment
    } finally {
      await this.redisService.releaseLock(
        `payment:${paymentId}`,
        lock.token!,
      );
    }
  }
}
```

## Dead Letter Queue

Jobs that fail after all retries can be monitored via BullMQ Board or custom admin endpoints. Failed jobs are retained for 7 days for debugging.

## Development

### Start Redis
```bash
docker run -p 6379:6379 redis:7-alpine
```

### Start Application
```bash
pnpm --filter @logistic/backend start:dev
```

### View Queue Status
Use BullMQ Board or implement custom endpoints to view queue statistics.

## Next Steps

1. Implement business logic in processors
2. Add job scheduling logic in relevant modules
3. Set up monitoring/alerting for failed jobs
4. Consider adding BullMQ Board for queue visualization
