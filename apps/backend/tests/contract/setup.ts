/**
 * Contract Test Setup
 * 
 * Global setup for contract tests.
 * This file runs before all contract tests.
 */

// Load environment variables for testing
import { config } from 'dotenv';
import { resolve } from 'path';

// Load test environment variables
config({ path: resolve(__dirname, '../../.env.test') });

// Set NODE_ENV to test (override readonly restriction)
Object.defineProperty(process.env, 'NODE_ENV', {
  value: 'test',
  writable: true,
});

console.log('🧪 Contract test environment initialized');
