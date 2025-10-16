import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

/**
 * Structured log entry interface
 */
interface LogEntry {
  level: string;
  timestamp: string;
  requestId: string;
  method: string;
  path: string;
  statusCode: number;
  latency: number;
  userAgent?: string;
  ip?: string;
}

/**
 * Logger interceptor for HTTP requests
 * 
 * Captures request timing and logs structured JSON with:
 * - level: log level (info, warn, error)
 * - timestamp: ISO 8601 timestamp
 * - requestId: unique request identifier
 * - method: HTTP method
 * - path: request path
 * - statusCode: HTTP status code
 * - latency: request duration in milliseconds
 * - userAgent: client user agent (optional)
 * - ip: client IP address (optional)
 */
@Injectable()
export class LoggerInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    
    const { method, url, headers } = request;
    const requestId = (request as any).requestId || headers['x-request-id'] || 'unknown';
    const userAgent = headers['user-agent'];
    const ip = request.ip || request.socket.remoteAddress;
    
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          this.logRequest(
            requestId,
            method,
            url,
            response.statusCode,
            startTime,
            userAgent,
            ip,
          );
        },
        error: (error: Error) => {
          // Log error responses
          this.logRequest(
            requestId,
            method,
            url,
            response.statusCode || 500,
            startTime,
            userAgent,
            ip,
            error,
          );
        },
      }),
    );
  }

  private logRequest(
    requestId: string,
    method: string,
    path: string,
    statusCode: number,
    startTime: number,
    userAgent?: string,
    ip?: string,
    error?: Error,
  ): void {
    const latency = Date.now() - startTime;
    
    const logEntry: LogEntry = {
      level: this.getLogLevel(statusCode),
      timestamp: new Date().toISOString(),
      requestId,
      method,
      path,
      statusCode,
      latency,
    };

    // Add optional fields
    if (userAgent) {
      logEntry.userAgent = userAgent;
    }
    if (ip) {
      logEntry.ip = ip;
    }

    // Log as JSON
    const logMessage = JSON.stringify(logEntry);
    
    if (error) {
      this.logger.error(logMessage, error.stack);
    } else if (statusCode >= 500) {
      this.logger.error(logMessage);
    } else if (statusCode >= 400) {
      this.logger.warn(logMessage);
    } else {
      this.logger.log(logMessage);
    }
  }

  private getLogLevel(statusCode: number): string {
    if (statusCode >= 500) return 'error';
    if (statusCode >= 400) return 'warn';
    return 'info';
  }
}
