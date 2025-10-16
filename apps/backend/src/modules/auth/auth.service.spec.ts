import { describe, it, expect, beforeEach } from 'vitest';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService();
  });

  describe('ping', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should return module name and operational message', () => {
      const result = service.ping();

      expect(result).toEqual({
        module: 'auth',
        message: 'Auth module is operational',
      });
    });

    it('should return consistent response', () => {
      const firstCall = service.ping();
      const secondCall = service.ping();

      expect(firstCall).toEqual(secondCall);
    });

    it('should have correct module name', () => {
      const result = service.ping();

      expect(result.module).toBe('auth');
    });

    it('should have message property', () => {
      const result = service.ping();

      expect(result).toHaveProperty('message');
      expect(typeof result.message).toBe('string');
      expect(result.message.length).toBeGreaterThan(0);
    });
  });
});
