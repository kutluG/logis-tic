import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES, type PaymentReauthJobData } from '../queues';

/**
 * Processor for payment re-authentication jobs
 * Handles payment methods that need re-authentication
 */
@Processor(QUEUE_NAMES.PAYMENTS_REAUTH, {
  concurrency: 3, // Process up to 3 jobs concurrently
})
export class PaymentsReauthProcessor extends WorkerHost {
  private readonly logger = new Logger(PaymentsReauthProcessor.name);

  async process(job: Job<PaymentReauthJobData>): Promise<void> {
    const { paymentId, userId, reason } = job.data;

    this.logger.log(
      `Processing payment reauth job ${job.id}: paymentId=${paymentId}, userId=${userId}, reason=${reason}`,
    );

    try {
      // TODO: Implement payment re-authentication logic
      // Examples:
      // - Send notification to user
      // - Generate re-auth link
      // - Update payment status
      // - Log security event

      this.logger.log(
        `Successfully processed payment reauth for payment ${paymentId}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to process payment reauth for payment ${paymentId}:`,
        error,
      );
      throw error; // Re-throw to trigger retry mechanism
    }
  }
}
