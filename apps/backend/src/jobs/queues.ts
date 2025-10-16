/**
 * Queue names for BullMQ job processing
 */
export const QUEUE_NAMES = {
  BIDS_EXPIRY: 'bids-expiry',
  PAYMENTS_REAUTH: 'payments-reauth',
  PAYOUT_BATCH: 'payout-batch',
} as const;

/**
 * Global queue configuration with retry, backoff, and dead-letter queue handling
 */
export const QUEUE_DEFAULT_CONFIG = {
  // Retry configuration
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 2000, // Start with 2 seconds
  },
  
  // Remove jobs after completion/failure to prevent memory bloat
  removeOnComplete: {
    age: 86400, // Keep completed jobs for 24 hours
    count: 1000, // Keep last 1000 completed jobs
  },
  removeOnFail: {
    age: 604800, // Keep failed jobs for 7 days
    count: 5000, // Keep last 5000 failed jobs
  },
};

/**
 * Dead Letter Queue configuration
 * Jobs that fail after all retries are moved to DLQ for manual review
 */
export const DLQ_CONFIG = {
  maxAge: 2592000, // Keep DLQ jobs for 30 days (in seconds)
  maxJobs: 10000, // Maximum number of jobs in DLQ
};

/**
 * Queue-specific job data types
 */
export interface BidExpiryJobData {
  bidId: string;
  expiresAt: Date;
}

export interface PaymentReauthJobData {
  paymentId: string;
  userId: string;
  reason: string;
}

export interface PayoutBatchJobData {
  batchId: string;
  payoutIds: string[];
  scheduledFor: Date;
}
