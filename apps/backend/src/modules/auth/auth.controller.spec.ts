import { describe, it, expect, beforeEach, vi } from 'vitest';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  beforeEach(() => {
    service = new AuthService();
    controller = new AuthController(service);
  });

  describe('ping', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });

    it('should call authService.ping()', () => {
      const spy = vi.spyOn(service, 'ping');

      controller.ping();

      expect(spy).toHaveBeenCalledOnce();
    });

    it('should return the result from authService.ping()', () => {
      const expectedResult = {
        module: 'auth',
        message: 'Auth module is operational',
      };

      const result = controller.ping();

      expect(result).toEqual(expectedResult);
    });

    it('should delegate to service without modification', () => {
      const serviceResult = service.ping();
      const controllerResult = controller.ping();

      expect(controllerResult).toEqual(serviceResult);
    });
  });

  describe('dependency injection', () => {
    it('should accept AuthService in constructor', () => {
      const mockService = new AuthService();
      const testController = new AuthController(mockService);

      expect(testController).toBeDefined();
    });

    it('should use injected service', () => {
      const mockService = {
        ping: vi.fn().mockReturnValue({ module: 'mock', message: 'mocked' }),
      } as unknown as AuthService;

      const testController = new AuthController(mockService);
      const result = testController.ping();

      expect(mockService.ping).toHaveBeenCalled();
      expect(result).toEqual({ module: 'mock', message: 'mocked' });
    });
  });
});
