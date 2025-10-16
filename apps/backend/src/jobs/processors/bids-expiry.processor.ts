import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES, type BidExpiryJobData } from '../queues';

/**
 * Processor for bid expiry jobs
 * Handles expired bids that need to be closed or archived
 */
@Processor(QUEUE_NAMES.BIDS_EXPIRY, {
  concurrency: 5, // Process up to 5 jobs concurrently
})
export class BidsExpiryProcessor extends WorkerHost {
  private readonly logger = new Logger(BidsExpiryProcessor.name);

  async process(job: Job<BidExpiryJobData>): Promise<void> {
    const { bidId, expiresAt } = job.data;

    this.logger.log(
      `Processing bid expiry job ${job.id}: bidId=${bidId}, expiresAt=${expiresAt}`,
    );

    try {
      // TODO: Implement bid expiry logic
      // Examples:
      // - Mark bid as expired
      // - Notify participants
      // - Update related shipment status
      // - Archive bid data

      this.logger.log(`Successfully processed bid expiry for bid ${bidId}`);
    } catch (error) {
      this.logger.error(
        `Failed to process bid expiry for bid ${bidId}:`,
        error,
      );
      throw error; // Re-throw to trigger retry mechanism
    }
  }
}
