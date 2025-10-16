import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import type { Request } from 'express';

/**
 * Device fingerprinting utility
 * 
 * Generates a device fingerprint from:
 * - IP address
 * - User agent
 * - Accept-Language header
 */
@Injectable()
export class DeviceFingerprintService {
  /**
   * Generate device fingerprint from request
   * 
   * @param req Express request object
   * @returns SHA-256 hash of device fingerprint
   */
  generate(req: Request): string {
    const ip = this.getIpAddress(req);
    const userAgent = req.headers['user-agent'] || '';
    const acceptLanguage = req.headers['accept-language'] || '';
    
    const fingerprint = `${ip}|${userAgent}|${acceptLanguage}`;
    
    return crypto.createHash('sha256').update(fingerprint).digest('hex');
  }

  /**
   * Extract IP address from request (handles proxies)
   * 
   * @param req Express request object
   * @returns IP address
   */
  private getIpAddress(req: Request): string {
    // Check for proxy headers first
    const forwardedFor = req.headers['x-forwarded-for'];
    if (forwardedFor) {
      // X-Forwarded-For can contain multiple IPs, take the first one
      const ips = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;
      if (ips) {
        const firstIp = ips.split(',')[0];
        if (firstIp) {
          return firstIp.trim();
        }
      }
    }

    const realIp = req.headers['x-real-ip'];
    if (realIp) {
      const ip = Array.isArray(realIp) ? realIp[0] : realIp;
      if (ip) {
        return ip;
      }
    }

    // Fall back to connection remote address
    return req.ip || req.socket.remoteAddress || 'unknown';
  }

  /**
   * Get user agent from request
   * 
   * @param req Express request object
   * @returns User agent string
   */
  getUserAgent(req: Request): string | null {
    const userAgent = req.headers['user-agent'];
    return userAgent || null;
  }

  /**
   * Get IP address (public method)
   * 
   * @param req Express request object
   * @returns IP address
   */
  getIp(req: Request): string {
    return this.getIpAddress(req);
  }
}
