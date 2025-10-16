import { randomUUID } from 'crypto';

import { Injectable, type NestMiddleware } from '@nestjs/common';

import type { Request, Response, NextFunction } from 'express';

/**
 * Request ID middleware
 * 
 * Propagates x-request-id header from incoming requests or generates a new UUID.
 * Attaches the request ID to the request object and adds it to response headers.
 * This enables request tracing across services and in logs.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();
    
    // Set header for propagation
    req.headers['x-request-id'] = requestId;
    
    // Attach to request object for use in controllers/services/interceptors
    (req as any).requestId = requestId;
    
    // Add to response headers for client tracking
    res.setHeader('x-request-id', requestId);
    
    next();
  }
}
