import { describe, it, expect, beforeEach, vi } from 'vitest';

import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController();
    // Reset time for consistent testing
    vi.useFakeTimers();
  });

  describe('check', () => {
    it('should return health status with ok status', () => {
      const result = controller.check();

      expect(result.status).toBe('ok');
    });

    it('should return version from environment or default', () => {
      const result = controller.check();

      expect(result.version).toBeDefined();
      expect(typeof result.version).toBe('string');
    });

    it('should return uptime in seconds', () => {
      // Advance time by 5 seconds
      vi.advanceTimersByTime(5000);

      const result = controller.check();

      expect(result.uptime).toBe(5);
      expect(typeof result.uptime).toBe('number');
    });

    it('should return current timestamp in ISO format', () => {
      const result = controller.check();

      expect(result.timestamp).toBeDefined();
      expect(() => new Date(result.timestamp)).not.toThrow();
      expect(result.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    });

    it('should return all required fields', () => {
      const result = controller.check();

      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('version');
      expect(result).toHaveProperty('uptime');
      expect(result).toHaveProperty('timestamp');
    });

    it('should increment uptime on subsequent calls', () => {
      const firstCheck = controller.check();
      
      // Wait 10 seconds
      vi.advanceTimersByTime(10000);
      
      const secondCheck = controller.check();

      expect(secondCheck.uptime).toBeGreaterThan(firstCheck.uptime);
      expect(secondCheck.uptime).toBe(10);
    });

    it('should return consistent version across multiple calls', () => {
      const firstCheck = controller.check();
      const secondCheck = controller.check();

      expect(firstCheck.version).toBe(secondCheck.version);
    });
  });

  describe('uptime calculation', () => {
    it('should handle large uptime values correctly', () => {
      // Advance time by 1 hour
      vi.advanceTimersByTime(3600000);

      const result = controller.check();

      expect(result.uptime).toBe(3600);
    });

    it('should return uptime as integer (no decimals)', () => {
      // Advance by 1.5 seconds
      vi.advanceTimersByTime(1500);

      const result = controller.check();

      expect(Number.isInteger(result.uptime)).toBe(true);
      expect(result.uptime).toBe(1);
    });
  });
});
