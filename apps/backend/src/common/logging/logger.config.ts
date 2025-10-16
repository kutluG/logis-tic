import pino from 'pino';

import type { AppConfigService } from '../config';

/**
 * Create Pino logger instance
 */
export function createLogger(config: AppConfigService) {
  const isDevelopment = config.isDevelopment;

  return pino({
    level: config.logLevel,
    formatters: {
      level: (label) => {
        return { level: label };
      },
    },
    ...(isDevelopment && {
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    }),
  });
}

/**
 * Pino-http configuration
 */
export function createPinoHttpConfig(config: AppConfigService) {
  return {
    logger: createLogger(config),
    customLogLevel: (res: any, err: any) => {
      if (res.statusCode >= 500 || err) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
    customSuccessMessage: (res: any) => {
      if (!res.req) return `${res.statusCode}`;
      return `${res.req.method} ${res.req.url} ${res.statusCode}`;
    },
    customErrorMessage: (err: any, res: any) => {
      if (!res.req) return `${res.statusCode} - ${err.message}`;
      return `${res.req.method} ${res.req.url} ${res.statusCode} - ${err.message}`;
    },
    customAttributeKeys: {
      req: 'request',
      res: 'response',
      err: 'error',
      responseTime: 'duration',
    },
    serializers: {
      req: (req: any) => ({
        id: req.headers?.['x-request-id'],
        method: req.method,
        url: req.url,
        query: req.query,
        params: req.params,
        headers: {
          host: req.headers?.host,
          userAgent: req.headers?.['user-agent'],
        },
      }),
      res: (res: any) => ({
        statusCode: res.statusCode,
      }),
    },
  };
}
