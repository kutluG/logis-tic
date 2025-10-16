/**
 * @fileoverview Backend application entry point
 * @module @logistic/backend
 */

import { ok, err, type Result } from '@logistic/shared';

/**
 * Application entry point
 */
const main = (): Result<void, Error> => {
  try {
    // eslint-disable-next-line no-console
    console.log('🚀 Backend application starting...');
    // eslint-disable-next-line no-console
    console.log('✅ Backend application started successfully');
    return ok(undefined);
  } catch (error) {
    console.error('❌ Failed to start backend application:', error);
    return err(error instanceof Error ? error : new Error('Unknown error'));
  }
};

// Start the application
const result = main();
if (!result.ok) {
  process.exit(1);
}
