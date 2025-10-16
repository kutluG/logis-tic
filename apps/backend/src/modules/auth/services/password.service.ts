import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import { AppConfigService } from '../../../common/config/app-config.service';
import * as crypto from 'crypto';

/**
 * Password hashing service using Argon2id
 * 
 * Security features:
 * - Argon2id algorithm (hybrid mode)
 * - Configurable memory cost, time cost, and parallelism
 * - Constant-time verification
 */
@Injectable()
export class PasswordService {
  private readonly memoryCost: number;
  private readonly timeCost: number;
  private readonly parallelism: number;

  constructor(private readonly configService: AppConfigService) {
    this.memoryCost = this.configService.passwordHashMemory;
    this.timeCost = this.configService.passwordHashTimeCost;
    this.parallelism = this.configService.passwordHashParallelism;
  }

  /**
   * Hash a password using Argon2id
   * 
   * @param password Plain text password
   * @returns Hashed password
   */
  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: this.memoryCost,
      timeCost: this.timeCost,
      parallelism: this.parallelism,
    });
  }

  /**
   * Verify a password against a hash using constant-time comparison
   * 
   * @param hash Stored password hash
   * @param password Plain text password to verify
   * @returns True if password matches, false otherwise
   */
  async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch (error) {
      // Invalid hash format or verification error
      return false;
    }
  }

  /**
   * Generate SHA-256 hash (for tokens)
   * 
   * @param data Data to hash
   * @returns Hex-encoded SHA-256 hash
   */
  hashSha256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Constant-time string comparison
   * Uses crypto.timingSafeEqual to prevent timing attacks
   * 
   * @param a First string
   * @param b Second string
   * @returns True if strings match, false otherwise
   */
  constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }

    const bufferA = Buffer.from(a, 'utf8');
    const bufferB = Buffer.from(b, 'utf8');

    try {
      return crypto.timingSafeEqual(bufferA, bufferB);
    } catch {
      return false;
    }
  }
}
