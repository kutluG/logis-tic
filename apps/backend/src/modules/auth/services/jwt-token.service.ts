import { Injectable } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { AppConfigService } from '../../../common/config/app-config.service';
import { UserRole } from '../../../database/entities';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';

/**
 * JWT payload for access tokens
 */
export interface JwtAccessPayload {
  sub: string; // user ID
  role: UserRole;
  jti: string; // JWT ID
  iat: number; // issued at
  exp: number; // expiration
}

/**
 * JWT payload for refresh tokens
 */
export interface JwtRefreshPayload {
  sub: string; // user ID
  jti: string; // JWT ID (token family ID)
  iat: number; // issued at
  exp: number; // expiration
}

/**
 * JWT service for access and refresh token generation/verification
 */
@Injectable()
export class JwtTokenService {
  private readonly accessSecret: string;
  private readonly accessTtl: string;
  private readonly refreshSecret: string;
  private readonly refreshTtl: string;
  private readonly issuer: string;
  private readonly audience: string;

  constructor(
    private readonly jwtService: NestJwtService,
    private readonly configService: AppConfigService,
  ) {
    this.accessSecret = this.configService.jwtAccessSecret;
    this.accessTtl = this.configService.jwtAccessTtl;
    this.refreshSecret = this.configService.jwtRefreshSecret;
    this.refreshTtl = this.configService.jwtRefreshTtl;
    this.issuer = this.configService.jwtIssuer;
    this.audience = this.configService.jwtAudience;
  }

  /**
   * Generate access token
   * 
   * @param userId User ID
   * @param role User role
   * @returns Access token and its JTI
   */
  generateAccessToken(userId: string, role: UserRole): { token: string; jti: string } {
    const jti = uuidv4();
    
    const token = this.jwtService.sign(
      {
        sub: userId,
        role,
        jti,
      },
      {
        secret: this.accessSecret,
        expiresIn: this.accessTtl,
        issuer: this.issuer,
        audience: this.audience,
      }
    );

    return { token, jti };
  }

  /**
   * Generate refresh token
   * 
   * @param userId User ID
   * @param jti JWT ID (for token family tracking)
   * @returns Refresh token
   */
  generateRefreshToken(userId: string, jti: string): string {
    return this.jwtService.sign(
      {
        sub: userId,
        jti,
      },
      {
        secret: this.refreshSecret,
        expiresIn: this.refreshTtl,
        issuer: this.issuer,
        audience: this.audience,
      }
    );
  }

  /**
   * Verify and decode access token
   * 
   * @param token Access token
   * @returns Decoded payload
   */
  async verifyAccessToken(token: string): Promise<JwtAccessPayload> {
    return this.jwtService.verifyAsync<JwtAccessPayload>(token, {
      secret: this.accessSecret,
      issuer: this.issuer,
      audience: this.audience,
    });
  }

  /**
   * Verify and decode refresh token
   * 
   * @param token Refresh token
   * @returns Decoded payload
   */
  async verifyRefreshToken(token: string): Promise<JwtRefreshPayload> {
    return this.jwtService.verifyAsync<JwtRefreshPayload>(token, {
      secret: this.refreshSecret,
      issuer: this.issuer,
      audience: this.audience,
    });
  }

  /**
   * Parse TTL string (e.g., "15m", "7d") to milliseconds
   * 
   * @param ttl TTL string
   * @returns Milliseconds
   */
  parseTtlToMs(ttl: string): number {
    const match = ttl.match(/^(\d+)([smhd])$/);
    if (!match || !match[1] || !match[2]) {
      throw new Error(`Invalid TTL format: ${ttl}`);
    }

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        throw new Error(`Unknown TTL unit: ${unit}`);
    }
  }

  /**
   * Calculate expiration date from TTL
   * 
   * @param ttl TTL string (e.g., "7d")
   * @returns Expiration date
   */
  calculateExpiration(ttl: string): Date {
    const ms = this.parseTtlToMs(ttl);
    return dayjs().add(ms, 'millisecond').toDate();
  }

  /**
   * Get refresh token expiration date
   * 
   * @returns Expiration date
   */
  getRefreshTokenExpiration(): Date {
    return this.calculateExpiration(this.refreshTtl);
  }
}
