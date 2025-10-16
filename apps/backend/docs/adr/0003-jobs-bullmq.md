# ADR-0003: Background Job Processing with BullMQ

**Status:** Accepted  
**Date:** October 2025  
**Deciders:** Development Team, Technical Lead  
**Related ADRs:** [ADR-0002: Tech Stack](./0002-tech-stack-nest-postgres-redis-s3.md)

## Context

The Logistic platform requires asynchronous processing for several use cases:

1. **Scheduled Tasks**:
   - Expire bids after a time limit (e.g., 24 hours)
   - Re-authorize payment holds before expiration (typically 7 days)
   - Process carrier payout batches daily/weekly
   - Send notification digests (daily/weekly summaries)

2. **Long-Running Operations**:
   - Send emails, SMS, push notifications (avoid blocking HTTP requests)
   - Generate reports (shipment analytics, payout summaries)
   - Process bulk data imports/exports

3. **Event-Driven Workflows**:
   - Shipment status changes trigger notifications
   - Payment captured → release funds to carrier
   - Dispute created → notify admin, freeze funds

4. **Retry & Error Handling**:
   - Retry failed external API calls (payment gateways, SMS providers)
   - Exponential backoff for transient failures
   - Dead letter queues for permanent failures

**Requirements:**
- Redis-backed (leverage existing Redis instance)
- Priority queues (high-priority notifications, low-priority reports)
- Scheduled/delayed jobs (cron-like scheduling)
- Job retries with backoff
- Job progress tracking
- Web UI for monitoring (optional but nice to have)
- TypeScript support with NestJS integration

## Decision

We will use **BullMQ** as our job queue library, backed by Redis.

**BullMQ** is a modern, TypeScript-first job queue for Node.js, successor to the popular Bull library.

## Alternatives Considered

### 1. **Bull** (Original Library)
- **Pros**: Mature, widely used, stable
- **Cons**: Not actively maintained, no TypeScript support, missing modern features
- **Verdict**: ❌ Superseded by BullMQ

### 2. **Agenda**
- **Pros**: MongoDB-backed, simple API
- **Cons**: Requires MongoDB (additional dependency), less performant than Redis-based solutions
- **Verdict**: ❌ Adds infrastructure complexity

### 3. **bee-queue**
- **Pros**: Simple, lightweight, Redis-backed
- **Cons**: Limited features (no priorities, no delayed jobs), less active development
- **Verdict**: ❌ Too simplistic for our needs

### 4. **Kue**
- **Pros**: Redis-backed, web UI
- **Cons**: Unmaintained (archived), no TypeScript support
- **Verdict**: ❌ Dead project

### 5. **AWS SQS / Google Cloud Tasks**
- **Pros**: Fully managed, no infrastructure
- **Cons**: Vendor lock-in, additional cost, network latency, less control
- **Verdict**: ❌ Overkill for MVP, adds external dependencies

### 6. **Custom Solution** (setTimeout, setInterval)
- **Pros**: No dependencies
- **Cons**: No persistence, no distribution, no monitoring, no error handling
- **Verdict**: ❌ Not production-ready

## Comparison Table

| Feature | BullMQ | Bull | Agenda | SQS | Custom |
|---------|--------|------|--------|-----|--------|
| **Backend** | Redis | Redis | MongoDB | AWS | In-memory |
| **TypeScript** | ✅ Native | ❌ Community types | ❌ Community types | ✅ SDK | ✅ Native |
| **NestJS Integration** | ✅ `@nestjs/bullmq` | ✅ `@nestjs/bull` | ❌ Manual | ❌ Manual | ✅ Native |
| **Priority Queues** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Delayed Jobs** | ✅ | ✅ | ✅ | ✅ (delay) | ❌ |
| **Cron Jobs** | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Retries** | ✅ Exponential backoff | ✅ Basic | ✅ | ✅ | ❌ |
| **Concurrency** | ✅ Per-queue | ✅ Per-queue | ✅ Global | ✅ | ❌ |
| **Web UI** | ✅ Bull Board | ✅ Bull Board | ✅ Agenda Dash | ✅ Console | ❌ |
| **Job Progress** | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Rate Limiting** | ✅ | ❌ | ❌ | ✅ (external) | ❌ |
| **Active Development** | ✅ | ❌ | ⚠️ Slow | ✅ | N/A |

**Winner:** BullMQ ✅

## Rationale

### Why BullMQ?

#### 1. **Modern Architecture** ✅
- Written in TypeScript from the ground up
- Uses Redis Streams (Redis 5.0+) for better performance
- Child process isolation (worker processes can't crash main app)

#### 2. **Rich Feature Set** ✅
- **Priorities**: High-priority jobs bypass queue
- **Delays**: Schedule jobs for future execution
- **Repeatable Jobs**: Cron-like syntax (`0 0 * * *` = daily at midnight)
- **Rate Limiting**: Limit jobs per second/minute
- **Job Progress**: Track completion percentage
- **Job Events**: Listen to job lifecycle (completed, failed, progress)

#### 3. **NestJS Integration** ✅
```typescript
// apps/backend/src/jobs/jobs.module.ts
@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [AppConfigModule],
      inject: [AppConfigService],
      useFactory: (config: AppConfigService) => ({
        connection: {
          host: config.redis.host,
          port: config.redis.port,
        },
      }),
    }),
    BullModule.registerQueue(
      { name: QUEUE_NAMES.BIDS_EXPIRY },
      { name: QUEUE_NAMES.PAYMENTS_REAUTH },
      { name: QUEUE_NAMES.PAYOUT_BATCH },
    ),
  ],
  providers: [
    BidsExpiryProcessor,
    PaymentsReauthProcessor,
    PayoutBatchProcessor,
  ],
})
export class JobsModule {}
```

#### 4. **Performance** ✅
- Redis Streams provide better throughput than Bull's BRPOP
- Worker processes scale horizontally (run multiple instances)
- Memory-efficient (jobs stored in Redis, not in Node.js heap)

#### 5. **Monitoring** ✅
- **Bull Board**: Web UI for job monitoring, retries, job inspection
- **Metrics**: Job counts, processing times, failure rates
- **Health Checks**: Detect stuck workers, stale jobs

#### 6. **Error Handling** ✅
```typescript
@Processor(QUEUE_NAMES.NOTIFICATIONS)
export class NotificationsProcessor {
  @Process('send-email')
  async sendEmail(job: Job<SendEmailData>) {
    try {
      await this.emailService.send(job.data);
      return { status: 'sent' };
    } catch (error) {
      // Automatic retry with exponential backoff
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
  
  @OnQueueFailed()
  async handleFailure(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed after ${job.attemptsMade} attempts:`, error);
    // Send to dead letter queue or alert admin
  }
}
```

## Implementation

### Queue Configuration

```typescript
// apps/backend/src/jobs/queues.ts
export const QUEUE_NAMES = {
  BIDS_EXPIRY: 'bids-expiry',
  PAYMENTS_REAUTH: 'payments-reauth',
  PAYOUT_BATCH: 'payout-batch',
  NOTIFICATIONS: 'notifications',
  REPORTS: 'reports',
} as const;

export const QUEUE_DEFAULT_CONFIG = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000, // Start with 5 seconds
  },
  removeOnComplete: 100, // Keep last 100 completed jobs
  removeOnFail: 500,     // Keep last 500 failed jobs
};
```

### Current Queues

#### 1. **Bids Expiry** (`bids-expiry`)
- **Purpose**: Automatically expire bids after TTL (e.g., 24 hours)
- **Trigger**: Cron job (every 5 minutes)
- **Logic**: Find bids with `expiresAt < now` and status = 'pending', mark as 'expired'

```typescript
@Processor(QUEUE_NAMES.BIDS_EXPIRY)
export class BidsExpiryProcessor {
  @Process()
  async expireBids(job: Job) {
    const expiredBids = await this.bidsService.findExpired();
    
    for (const bid of expiredBids) {
      await this.bidsService.markExpired(bid.id);
      this.logger.info(`Bid ${bid.id} expired`);
    }
    
    return { processed: expiredBids.length };
  }
}
```

#### 2. **Payment Re-authorization** (`payments-reauth`)
- **Purpose**: Re-authorize payment holds before they expire (typically 7 days)
- **Trigger**: Scheduled (daily at 2 AM)
- **Logic**: Find payments expiring in <2 days, call payment gateway to re-auth

```typescript
@Processor(QUEUE_NAMES.PAYMENTS_REAUTH)
export class PaymentsReauthProcessor {
  @Process()
  async reauthPayments(job: Job) {
    const expiringPayments = await this.paymentsService.findExpiringSoon();
    
    for (const payment of expiringPayments) {
      try {
        await this.paymentGateway.reauthorize(payment.id);
        this.logger.info(`Payment ${payment.id} re-authorized`);
      } catch (error) {
        this.logger.error(`Failed to re-auth payment ${payment.id}:`, error);
        // Notify admin
      }
    }
    
    return { reauthorized: expiringPayments.length };
  }
}
```

#### 3. **Payout Batch Processing** (`payout-batch`)
- **Purpose**: Process scheduled carrier payouts in batches
- **Trigger**: Scheduled (daily at 6 AM, or on-demand)
- **Logic**: Aggregate pending payouts, submit to payment processor, mark as processed

```typescript
@Processor(QUEUE_NAMES.PAYOUT_BATCH)
export class PayoutBatchProcessor {
  @Process()
  async processBatch(job: Job<{ batchId: string }>) {
    const batch = await this.payoutsService.getBatch(job.data.batchId);
    
    job.updateProgress(0);
    
    const total = batch.payouts.length;
    for (let i = 0; i < total; i++) {
      await this.payoutsService.processPayout(batch.payouts[i].id);
      job.updateProgress((i + 1) / total * 100);
    }
    
    await this.payoutsService.markBatchComplete(batch.id);
    return { processed: total };
  }
}
```

### Planned Queues

#### 4. **Notifications** (`notifications`) - Future
- **Email**: Welcome emails, shipment updates, payment confirmations
- **SMS**: OTP codes, urgent alerts
- **Push**: Mobile app notifications
- **In-App**: Dashboard notifications

#### 5. **Reports** (`reports`) - Future
- **Shipment Analytics**: Generate monthly reports
- **Payout Summaries**: Weekly summaries for carriers
- **Financial Reports**: Monthly accounting exports

### Adding a New Job

```typescript
// 1. Define queue name
export const QUEUE_NAMES = {
  // ...existing
  MY_NEW_QUEUE: 'my-new-queue',
};

// 2. Register queue in JobsModule
BullModule.registerQueue({ name: QUEUE_NAMES.MY_NEW_QUEUE }),

// 3. Create processor
@Processor(QUEUE_NAMES.MY_NEW_QUEUE)
export class MyNewProcessor {
  @Process('my-job-type')
  async process(job: Job<MyJobData>) {
    // Process job
  }
}

// 4. Enqueue job from service
@Injectable()
export class MyService {
  constructor(
    @InjectQueue(QUEUE_NAMES.MY_NEW_QUEUE)
    private queue: Queue,
  ) {}
  
  async doSomething() {
    await this.queue.add('my-job-type', { foo: 'bar' }, {
      priority: 1,
      delay: 5000, // 5 seconds
    });
  }
}
```

## Consequences

### Positive Consequences ✅

1. **Decoupled Architecture**: API requests return immediately, jobs process asynchronously
2. **Reliability**: Jobs persist in Redis, survive app restarts
3. **Scalability**: Add more worker processes to handle increased load
4. **Observability**: Bull Board provides real-time monitoring
5. **Error Handling**: Automatic retries with exponential backoff
6. **Developer Experience**: TypeScript types, NestJS integration, clear API

### Negative Consequences ⚠️

1. **Redis Dependency**: Jobs are lost if Redis crashes (mitigated by Redis persistence)
2. **Memory Usage**: Large job payloads consume Redis memory (use external storage for large data)
3. **Complexity**: Additional monitoring, error handling, dead letter queues
4. **Debugging**: Harder to debug async workflows than synchronous code

### Mitigation Strategies

1. **Redis Persistence**: Enable AOF (Append-Only File) for durability
2. **Job Payload Size**: Store references (IDs), not full objects
3. **Dead Letter Queues**: Failed jobs move to separate queue for manual inspection
4. **Monitoring**: Integrate Bull Board, set up alerts for job failures
5. **Testing**: Use in-memory Redis for unit tests

## Monitoring

### Bull Board Setup

```typescript
// apps/backend/src/main.ts
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [
    new BullMQAdapter(bidsExpiryQueue),
    new BullMQAdapter(paymentsReauthQueue),
    new BullMQAdapter(payoutBatchQueue),
  ],
  serverAdapter,
});

app.use('/admin/queues', serverAdapter.getRouter());
```

**Access:** `http://localhost:3000/admin/queues`

### Metrics to Track

- **Job Throughput**: Jobs processed per minute
- **Job Latency**: Time from enqueue to completion
- **Failure Rate**: % of jobs that fail
- **Retry Rate**: % of jobs that require retries
- **Queue Depth**: Number of pending jobs (alerts if > 1000)

## Security Considerations

1. **Admin UI Protection**: Require authentication for Bull Board (production)
2. **Job Payload**: Don't store sensitive data (passwords, tokens) in jobs
3. **Redis Security**: Use Redis AUTH, TLS in production
4. **Rate Limiting**: Prevent job queue flooding (limit enqueue rate)

## Future Enhancements

1. **Job Prioritization**: High-priority jobs (payment failures) bypass queue
2. **Job Batching**: Process multiple jobs in single database transaction
3. **Distributed Locking**: Prevent duplicate job execution across workers
4. **Job Chaining**: Trigger jobs based on completion of other jobs
5. **Scheduled Reports**: Cron jobs for daily/weekly/monthly reports

## References

- [BullMQ Documentation](https://docs.bullmq.io/)
- [Bull Board (Monitoring UI)](https://github.com/felixmosh/bull-board)
- [NestJS Bull Integration](https://docs.nestjs.com/techniques/queues)
- [Redis Persistence](https://redis.io/docs/management/persistence/)

---

**Review Schedule:** Quarterly  
**Next Review:** January 2026  
**Supersedes:** None  
**Superseded By:** None
