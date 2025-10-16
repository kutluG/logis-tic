import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from '../../database/entities/user.entity';
import { FailedLoginAttempt } from '../../database/entities/failed-login-attempt.entity';
import { PasswordService } from './services/password.service';
import { JwtTokenService } from './services/jwt-token.service';
import { RefreshTokenService } from './services/refresh-token.service';
import { DeviceFingerprintService } from './services/device-fingerprint.service';
import { RegisterDto, LoginDto, RefreshTokenDto, AuthResponseDto, UserProfileDto } from './dto';
import { AuthErrorCode } from './auth.errors';
import type { Request } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Auth service
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(FailedLoginAttempt)
    private readonly failedLoginRepo: Repository<FailedLoginAttempt>,
    private readonly passwordService: PasswordService,
    private readonly jwtTokenService: JwtTokenService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly deviceFingerprintService: DeviceFingerprintService,
  ) {}

  /**
   * Register a new user
   */
  async register(dto: RegisterDto): Promise<void> {
    // Normalize email
    const email = dto.email.trim().toLowerCase();

    // Check if email already exists
    const existingUser = await this.userRepo.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException({
        error: {
          code: AuthErrorCode.EMAIL_ALREADY_EXISTS,
          message: 'Email address is already registered',
        },
      });
    }

    // Hash password
    const passwordHash = await this.passwordService.hashPassword(dto.password);

    // Create user
    const user = this.userRepo.create({
      email,
      password_hash: passwordHash,
      first_name: '',
      last_name: '',
      role: dto.role || UserRole.SHIPPER,
      status: UserStatus.ACTIVE,
    });

    await this.userRepo.save(user);
  }

  /**
   * Login user
   */
  async login(dto: LoginDto, req: Request): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();
    
    // Find user
    const user = await this.userRepo.findOne({ where: { email } });
    
    if (!user) {
      await this.recordFailedLogin(null, email, req);
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.INVALID_CREDENTIALS,
          message: 'Invalid email or password',
        },
      });
    }

    // Check if user is blocked
    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.USER_BLOCKED,
          message: 'Your account has been blocked. Please contact support.',
        },
      });
    }

    // Verify password
    const isPasswordValid = await this.passwordService.verifyPassword(
      user.password_hash,
      dto.password
    );

    if (!isPasswordValid) {
      await this.recordFailedLogin(user.id, email, req);
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.INVALID_CREDENTIALS,
          message: 'Invalid email or password',
        },
      });
    }

    // Generate tokens
    const { access_token, refresh_token } = await this.generateTokenPair(user, req);

    // Update last login
    user.last_login_at = new Date();
    await this.userRepo.save(user);

    return { access_token, refresh_token };
  }

  /**
   * Refresh access token
   */
  async refresh(dto: RefreshTokenDto, req: Request): Promise<AuthResponseDto> {
    // Verify and rotate token
    const { user, jti: oldJti } = await this.refreshTokenService.verifyAndRotate(dto.refresh_token);

    // Check if user is blocked
    if (user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.USER_BLOCKED,
          message: 'Your account has been blocked',
        },
      });
    }

    // Generate new token pair
    const { access_token, refresh_token, newJti } = await this.generateTokenPair(user, req);

    // Mark old token as replaced
    await this.refreshTokenService.markAsReplaced(oldJti, newJti);

    return { access_token, refresh_token };
  }

  /**
   * Logout (revoke single refresh token)
   */
  async logout(dto: RefreshTokenDto): Promise<void> {
    await this.refreshTokenService.revokeToken(dto.refresh_token);
  }

  /**
   * Logout all devices (revoke all user's refresh tokens)
   */
  async logoutAll(userId: string): Promise<void> {
    await this.refreshTokenService.revokeAllUserTokens(userId);
  }

  /**
   * Get current user profile
   */
  async getProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.USER_NOT_FOUND,
          message: 'User not found',
        },
      });
    }

    return {
      id: user.id,
      email: user.email,
      role: user.role,
      status: user.status,
      last_login_at: user.last_login_at,
    };
  }

  /**
   * Generate access and refresh token pair
   */
  private async generateTokenPair(user: User, req: Request): Promise<{ access_token: string; refresh_token: string; newJti: string }> {
    // Generate access token
    const { token: accessToken } = this.jwtTokenService.generateAccessToken(user.id, user.role);

    // Generate refresh token with new JTI
    const refreshJti = uuidv4();
    const refreshToken = this.jwtTokenService.generateRefreshToken(user.id, refreshJti);

    // Store refresh token in database
    const ip = this.deviceFingerprintService.getIp(req);
    const userAgent = this.deviceFingerprintService.getUserAgent(req);
    const deviceFingerprint = this.deviceFingerprintService.generate(req);

    await this.refreshTokenService.createRefreshToken(
      user.id,
      refreshToken,
      ip,
      userAgent,
      deviceFingerprint
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      newJti: refreshJti,
    };
  }

  /**
   * Record failed login attempt
   */
  private async recordFailedLogin(userId: string | null, email: string, req: Request): Promise<void> {
    const ip = this.deviceFingerprintService.getIp(req);
    const userAgent = this.deviceFingerprintService.getUserAgent(req);

    const attempt = this.failedLoginRepo.create({
      user_id: userId,
      email_tried: email,
      ip,
      user_agent: userAgent,
    });

    await this.failedLoginRepo.save(attempt);
  }

  ping(): { module: string; message: string } {
    return {
      module: 'auth',
      message: 'Auth module is operational',
    };
  }
}
