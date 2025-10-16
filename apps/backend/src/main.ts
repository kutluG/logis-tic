import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';

import { AppModule } from './app.module';
import { AppConfigService } from './common/config';
import { createPinoHttpConfig } from './common/logging';
import { LoggerInterceptor } from './common/logging/logger.interceptor';
import { setupSwagger } from './docs/swagger';

/**
 * Bootstrap the NestJS application
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Get config service
  const configService = app.get(AppConfigService);

  // Setup logging
  const pinoHttpConfig = createPinoHttpConfig(configService);
  app.use(pinoHttp(pinoHttpConfig));

  // Security: Helmet with sensible defaults
  app.use(
    helmet({
      // Disable x-powered-by header
      hidePoweredBy: true,
      // Enable other security headers
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
    })
  );

  // CORS: Support comma-separated allowlist
  const corsOrigins = configService.corsOrigins;
  app.enableCors({
    origin: corsOrigins.length === 1 && corsOrigins[0] === '*' 
      ? '*' 
      : corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
    exposedHeaders: ['x-request-id'],
  });

  // Rate limiting: Skip health and docs endpoints
  app.use(
    rateLimit({
      windowMs: configService.rateLimitTtl,
      max: configService.rateLimitMax,
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
      skip: (req) => {
        // Skip health check endpoint
        if (configService.rateLimitSkipHealth && req.path === '/health') {
          return true;
        }
        // Skip documentation endpoints
        if (configService.rateLimitSkipDocs && req.path.startsWith('/docs')) {
          return true;
        }
        return false;
      },
    })
  );

  // Global logger interceptor for structured logging
  app.useGlobalInterceptors(new LoggerInterceptor());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // API prefix
  app.setGlobalPrefix(configService.apiPrefix);

  // Swagger documentation (dev only)
  if (configService.swaggerEnabled) {
    setupSwagger(app);
  }

  // Start server
  const port = configService.port;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 API documentation: http://localhost:${port}/docs`);
  console.log(`🏥 Health check: http://localhost:${port}/health`);
  console.log(`🔧 API endpoint: http://localhost:${port}/${configService.apiPrefix}`);
  console.log(`🔒 Security: Helmet enabled, CORS: ${corsOrigins.join(', ')}`);
  console.log(`⏱️  Rate limit: ${configService.rateLimitMax} requests per ${configService.rateLimitTtl}ms`);
}

bootstrap().catch((error) => {
  console.error('Failed to start application:', error);
  process.exit(1);
});
