import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { RefreshToken } from '../../../database/entities/refresh-token.entity';
import { User } from '../../../database/entities/user.entity';
import { PasswordService } from './password.service';
import { JwtTokenService } from './jwt-token.service';
import { v4 as uuidv4 } from 'uuid';
import { AuthErrorCode } from '../auth.errors';

/**
 * Refresh token service for token rotation and family tracking
 * 
 * Security features:
 * - Token rotation: new tokens on each refresh
 * - Token family tracking: detect reuse attacks
 * - Automatic revocation of token families on reuse detection
 */
@Injectable()
export class RefreshTokenService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly passwordService: PasswordService,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  /**
   * Create and store a new refresh token
   * 
   * @param userId User ID
   * @param tokenString Raw token string
   * @param ip Client IP address
   * @param userAgent User agent string
   * @param deviceFingerprint Device fingerprint hash
   * @returns Stored refresh token entity
   */
  async createRefreshToken(
    userId: string,
    tokenString: string,
    ip: string | null,
    userAgent: string | null,
    deviceFingerprint: string | null,
  ): Promise<RefreshToken> {
    const tokenHash = this.passwordService.hashSha256(tokenString);
    const jti = uuidv4();
    
    const refreshToken = this.refreshTokenRepo.create({
      jti,
      user_id: userId,
      token_hash: tokenHash,
      issued_at: new Date(),
      expires_at: this.jwtTokenService.getRefreshTokenExpiration(),
      ip,
      user_agent: userAgent,
      device_fingerprint: deviceFingerprint,
      is_revoked: false,
      replaced_by: null,
    });

    return this.refreshTokenRepo.save(refreshToken);
  }

  /**
   * Verify refresh token and handle rotation
   * 
   * This method:
   * 1. Verifies the JWT signature
   * 2. Checks if token is revoked
   * 3. Detects reuse attacks
   * 4. Marks old token as replaced
   * 
   * @param tokenString Raw token string
   * @returns User and refresh token JTI
   * @throws UnauthorizedException if token is invalid, expired, or reused
   */
  async verifyAndRotate(tokenString: string): Promise<{ user: User; jti: string }> {
    // Verify JWT signature and decode
    let payload;
    try {
      payload = await this.jwtTokenService.verifyRefreshToken(tokenString);
    } catch (error) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.INVALID_TOKEN,
          message: 'Invalid or expired refresh token',
        },
      });
    }

    // Find token in database by hash
    const tokenHash = this.passwordService.hashSha256(tokenString);
    const storedToken = await this.refreshTokenRepo.findOne({
      where: { token_hash: tokenHash },
      relations: ['user'],
    });

    if (!storedToken) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.INVALID_TOKEN,
          message: 'Refresh token not found',
        },
      });
    }

    // Check if token is expired
    if (new Date() > storedToken.expires_at) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.TOKEN_EXPIRED,
          message: 'Refresh token has expired',
        },
      });
    }

    // REUSE DETECTION: If token is already revoked, it means someone tried to reuse it
    // Revoke the entire token family (all tokens in the chain)
    if (storedToken.is_revoked) {
      await this.revokeTokenFamily(storedToken.jti);
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.TOKEN_REUSED,
          message: 'Refresh token reuse detected. All tokens in this family have been revoked. Please log in again.',
        },
      });
    }

    // Token is valid, return user and JTI for rotation
    return {
      user: storedToken.user,
      jti: storedToken.jti,
    };
  }

  /**
   * Mark old token as replaced and revoked
   * 
   * @param oldJti Old token JTI
   * @param newJti New token JTI
   */
  async markAsReplaced(oldJti: string, newJti: string): Promise<void> {
    await this.refreshTokenRepo.update(
      { jti: oldJti },
      {
        is_revoked: true,
        replaced_by: newJti,
      }
    );
  }

  /**
   * Revoke a single token by token string
   * 
   * @param tokenString Raw token string
   */
  async revokeToken(tokenString: string): Promise<void> {
    const tokenHash = this.passwordService.hashSha256(tokenString);
    await this.refreshTokenRepo.update(
      { token_hash: tokenHash },
      { is_revoked: true }
    );
  }

  /**
   * Revoke entire token family (all tokens in the chain)
   * 
   * This is used when reuse is detected to invalidate all tokens
   * that were part of the rotation chain.
   * 
   * @param jti Any JTI in the family
   */
  async revokeTokenFamily(jti: string): Promise<void> {
    // Find the root of the token family by following replaced_by backwards
    const rootJti = await this.findFamilyRoot(jti);
    
    // Get all tokens in the family by following replaced_by forwards
    const familyTokens = await this.getFamilyTokens(rootJti);
    
    // Revoke all tokens in the family
    if (familyTokens.length > 0) {
      const jtis = familyTokens.map(t => t.jti);
      await this.refreshTokenRepo
        .createQueryBuilder()
        .update()
        .set({ is_revoked: true })
        .whereInIds(jtis)
        .execute();
    }
  }

  /**
   * Revoke all active refresh tokens for a user
   * 
   * @param userId User ID
   */
  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.refreshTokenRepo.update(
      { user_id: userId, is_revoked: false },
      { is_revoked: true }
    );
  }

  /**
   * Find the root token of a family by following replaced_by backwards
   * 
   * @param jti Token JTI
   * @returns Root token JTI
   */
  private async findFamilyRoot(jti: string): Promise<string> {
    const token = await this.refreshTokenRepo.findOne({ where: { jti } });
    if (!token) {
      return jti;
    }

    // If this token replaced another token, keep going backwards
    const parentToken = await this.refreshTokenRepo.findOne({
      where: { replaced_by: jti },
    });

    if (parentToken) {
      return this.findFamilyRoot(parentToken.jti);
    }

    return jti;
  }

  /**
   * Get all tokens in a family by following replaced_by forwards
   * 
   * @param rootJti Root token JTI
   * @returns Array of all tokens in the family
   */
  private async getFamilyTokens(rootJti: string): Promise<RefreshToken[]> {
    const tokens: RefreshToken[] = [];
    const visited = new Set<string>();

    const collectTokens = async (jti: string) => {
      if (visited.has(jti)) {
        return;
      }
      visited.add(jti);

      const token = await this.refreshTokenRepo.findOne({ where: { jti } });
      if (token) {
        tokens.push(token);

        // Find tokens that replaced this one
        const childToken = await this.refreshTokenRepo.findOne({
          where: { jti: token.replaced_by || '' },
        });

        if (childToken) {
          await collectTokens(childToken.jti);
        }
      }
    };

    await collectTokens(rootJti);
    return tokens;
  }

  /**
   * Clean up expired tokens (for maintenance jobs)
   * 
   * @returns Number of tokens deleted
   */
  async cleanupExpiredTokens(): Promise<number> {
    const result = await this.refreshTokenRepo
      .createQueryBuilder()
      .delete()
      .where('expires_at < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }
}
