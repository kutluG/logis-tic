/**
 * @fileoverview Shared utilities and types for the logistic monorepo
 * @module @logistic/shared
 */

// ============================================================================
// Result Type - Railway-oriented programming pattern
// ============================================================================

/**
 * Represents a successful result
 */
export type Ok<T> = {
  ok: true;
  value: T;
};

/**
 * Represents a failed result
 */
export type Err<E> = {
  ok: false;
  error: E;
};

/**
 * Result type for railway-oriented programming
 * Use this for operations that can fail gracefully
 */
export type Result<T, E = Error> = Ok<T> | Err<E>;

/**
 * Creates a successful result
 */
export const ok = <T>(value: T): Ok<T> => ({ ok: true, value });

/**
 * Creates a failed result
 */
export const err = <E>(error: E): Err<E> => ({ ok: false, error });

/**
 * Type guard to check if result is Ok
 */
export const isOk = <T, E>(result: Result<T, E>): result is Ok<T> => result.ok === true;

/**
 * Type guard to check if result is Err
 */
export const isErr = <T, E>(result: Result<T, E>): result is Err<E> => result.ok === false;

// ============================================================================
// Validation Schemas (Zod) - Placeholder for future use
// ============================================================================

import { z } from 'zod';

/**
 * Example validation schema - replace with actual schemas as needed
 */
export const exampleSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  createdAt: z.date(),
});

export type ExampleType = z.infer<typeof exampleSchema>;

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Safely parse JSON with error handling
 */
export const safeJsonParse = <T>(json: string): Result<T, Error> => {
  try {
    const parsed = JSON.parse(json) as T;
    return ok(parsed);
  } catch (error) {
    return err(error instanceof Error ? error : new Error('Failed to parse JSON'));
  }
};

/**
 * Sleep utility for async operations
 */
export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Create a debounced function
 */
export const debounce = <T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn(...args);
    }, delay);
  };
};

// ============================================================================
// Re-exports
// ============================================================================

export { z } from 'zod';
