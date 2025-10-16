import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { z } from 'zod';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

/**
 * Contract Test: Health Check Endpoint
 * 
 * This test verifies that the /health endpoint adheres to its expected contract:
 * - Returns 200 OK
 * - Response body matches the expected schema
 * - Response contains required fields
 * 
 * Contract tests ensure API stability and prevent breaking changes.
 */

// Define expected response schema
const HealthResponseSchema = z.object({
  status: z.enum(['ok', 'error']),
  info: z
    .object({
      database: z.object({
        status: z.enum(['up', 'down']),
      }),
    })
    .optional(),
  error: z.record(z.any()).optional(),
  details: z
    .object({
      database: z.object({
        status: z.enum(['up', 'down']),
      }),
    })
    .optional(),
});

type HealthResponse = z.infer<typeof HealthResponseSchema>;

describe('Health Check Contract', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return 200 OK', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      expect(response.status).toBe(200);
    });

    it('should return valid health check response schema', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      // Validate response matches schema
      const parseResult = HealthResponseSchema.safeParse(response.body);

      if (!parseResult.success) {
        console.error('Schema validation errors:', parseResult.error.errors);
      }

      expect(parseResult.success).toBe(true);
    });

    it('should contain status field', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      expect(response.body).toHaveProperty('status');
      expect(['ok', 'error']).toContain(response.body.status);
    });

    it('should return Content-Type application/json', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });

    it('should include database health status when status is ok', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      if (response.body.status === 'ok') {
        expect(response.body).toHaveProperty('info');
        expect(response.body.info).toHaveProperty('database');
        expect(response.body.info.database).toHaveProperty('status');
      }
    });
  });

  describe('Response Time Contract', () => {
    it('should respond within acceptable time (< 1000ms)', async () => {
      const startTime = Date.now();

      await request(app.getHttpServer()).get('/health');

      const duration = Date.now() - startTime;

      expect(duration).toBeLessThan(1000);
    });
  });

  describe('Security Headers Contract', () => {
    it('should include security headers', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      // Helmet security headers
      expect(response.headers).toHaveProperty('x-content-type-options');
      expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    it('should not expose sensitive information', async () => {
      const response = await request(app.getHttpServer()).get('/health');

      // Should not expose x-powered-by header
      expect(response.headers).not.toHaveProperty('x-powered-by');
    });
  });
});
