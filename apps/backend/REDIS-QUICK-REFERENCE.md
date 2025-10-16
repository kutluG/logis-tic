# Redis & BullMQ Quick Reference

## 🚀 Quick Start

### Start Redis
```bash
docker-compose up -d redis
```

### Environment Variable
```env
REDIS_URL=redis://localhost:6379
```

---

## 🔐 Distributed Locks

### Basic Usage
```typescript
const lock = await redisService.acquireLock('resource-id', 30000);
if (lock.acquired) {
  try {
    // Critical section
  } finally {
    await redisService.releaseLock('resource-id', lock.token!);
  }
}
```

### Extend Lock
```typescript
await redisService.extendLock('resource-id', lock.token!, 10000);
```

---

## 📮 Job Queues

### Queue Names
```typescript
import { QUEUE_NAMES } from './jobs/queues';

QUEUE_NAMES.BIDS_EXPIRY        // 'bids-expiry'
QUEUE_NAMES.PAYMENTS_REAUTH    // 'payments-reauth'
QUEUE_NAMES.PAYOUT_BATCH       // 'payout-batch'
```

### Add Job
```typescript
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

constructor(
  @InjectQueue(QUEUE_NAMES.BIDS_EXPIRY) 
  private queue: Queue,
) {}

await this.queue.add('job-name', { 
  /* job data */ 
}, {
  delay: 5000,        // Delay 5 seconds
  attempts: 3,        // Retry 3 times
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
});
```

### Scheduled Job
```typescript
await this.queue.add('scheduled', data, {
  delay: targetDate.getTime() - Date.now(),
});
```

### Recurring Job
```typescript
await this.queue.add('recurring', data, {
  repeat: {
    every: 60000,     // Every minute
  },
});
```

---

## 🏥 Health Check

### Endpoint
```
GET /health
```

### Response
```json
{
  "status": "ok",
  "redis": { "connected": true },
  "database": { "connected": true }
}
```

---

## 🧪 Testing

### Test Redis
```bash
cd apps/backend
npx ts-node -r tsconfig-paths/register src/test-redis.ts
```

### Test Queues
```bash
cd apps/backend
npx ts-node -r tsconfig-paths/register src/test-queues.ts
```

---

## 📊 Queue Configuration

### Defaults (per queue)
- **Attempts**: 3 retries
- **Backoff**: Exponential (2s, 4s, 8s)
- **Completed retention**: 24 hours or 1000 jobs
- **Failed retention**: 7 days or 5000 jobs

### Concurrency
- `bids-expiry`: 5 concurrent jobs
- `payments-reauth`: 3 concurrent jobs
- `payout-batch`: 2 concurrent jobs

---

## 🛠️ Processor Template

```typescript
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('queue-name', { concurrency: 5 })
export class MyProcessor extends WorkerHost {
  private readonly logger = new Logger(MyProcessor.name);

  async process(job: Job<MyJobData>): Promise<void> {
    this.logger.log(`Processing job ${job.id}`);
    try {
      // Implement logic here
      this.logger.log(`Job ${job.id} completed`);
    } catch (error) {
      this.logger.error(`Job ${job.id} failed:`, error);
      throw error; // Trigger retry
    }
  }
}
```

---

## 📚 Documentation

- Full guide: `apps/backend/REDIS-JOBS.md`
- Implementation summary: `apps/backend/REDIS-IMPLEMENTATION-SUMMARY.md`

---

## 🔗 Useful Commands

```bash
# Build
pnpm --filter @logistic/backend build

# Type check
pnpm --filter @logistic/backend type-check

# Start dev
pnpm --filter @logistic/backend start:dev

# Start Redis
docker-compose up -d redis

# View Redis logs
docker logs logistic-redis

# Redis CLI
docker exec -it logistic-redis redis-cli
```
