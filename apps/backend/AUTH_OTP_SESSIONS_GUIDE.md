# Auth Enhancement Implementation Guide - OTP, Sessions, Consent & Audit

## ✅ Completed

### 1. Dependencies Installed
- ✅ @nestjs-modules/mailer
- ✅ nodemailer
- ✅ user-agents
- ✅ @types/nodemailer
- ✅ @types/user-agents

### 2. Database Entities Created
- ✅ **OtpCode** - Email/SMS verification with SHA-256 hashing
- ✅ **LegalConsent** - TERMS/PRIVACY/KVKK tracking
- ✅ **AuditLog** - Comprehensive audit trail

## 🚧 Implementation Steps

### Step 1: Update Error Codes

Add to `src/modules/auth/auth.errors.ts`:

```typescript
export enum AuthErrorCode {
  // ... existing codes
  OTP_TOO_MANY_REQUESTS = 'OTP_TOO_MANY_REQUESTS',
  OTP_INVALID_OR_EXPIRED = 'OTP_INVALID_OR_EXPIRED',
  OTP_MAX_ATTEMPTS_EXCEEDED = 'OTP_MAX_ATTEMPTS_EXCEEDED',
  CONSENT_REQUIRED = 'CONSENT_REQUIRED',
  SESSION_NOT_FOUND = 'SESSION_NOT_FOUND',
  SESSION_FORBIDDEN = 'SESSION_FORBIDDEN',
}
```

### Step 2: Create OTP DTOs

Create `src/modules/auth/dto/otp-send.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, IsEmail, Matches } from 'class-validator';
import { OtpChannel, OtpPurpose } from '../../../database/entities';

export class SendOtpDto {
  @ApiProperty({
    description: 'Delivery channel',
    enum: OtpChannel,
    example: OtpChannel.EMAIL,
  })
  @IsEnum(OtpChannel)
  channel!: OtpChannel;

  @ApiProperty({
    description: 'Email or E.164 phone number',
    example: 'user@example.com',
  })
  @IsString()
  destination!: string;

  @ApiProperty({
    description: 'OTP purpose',
    enum: OtpPurpose,
    example: OtpPurpose.LOGIN,
  })
  @IsEnum(OtpPurpose)
  purpose!: OtpPurpose;
}
```

Create `src/modules/auth/dto/otp-verify.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, IsEnum } from 'class-validator';
import { OtpPurpose } from '../../../database/entities';

export class VerifyOtpDto {
  @ApiProperty({
    description: 'Email or E.164 phone number',
    example: 'user@example.com',
  })
  @IsString()
  destination!: string;

  @ApiProperty({
    description: '6-digit OTP code',
    example: '123456',
  })
  @IsString()
  @Length(6, 6)
  code!: string;

  @ApiProperty({
    description: 'OTP purpose (must match send request)',
    enum: OtpPurpose,
    example: OtpPurpose.LOGIN,
  })
  @IsEnum(OtpPurpose)
  purpose!: OtpPurpose;
}
```

### Step 3: Create Consent DTOs

Create `src/modules/auth/dto/consent-create.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString, MinLength } from 'class-validator';
import { LegalDocumentType } from '../../../database/entities';

export class CreateConsentDto {
  @ApiProperty({
    description: 'Document type',
    enum: LegalDocumentType,
    example: LegalDocumentType.TERMS,
  })
  @IsEnum(LegalDocumentType)
  doc!: LegalDocumentType;

  @ApiProperty({
    description: 'Document version',
    example: '1.0.0',
  })
  @IsString()
  @MinLength(1)
  version!: string;
}

export class ConsentResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty({ enum: LegalDocumentType })
  doc!: LegalDocumentType;

  @ApiProperty()
  version!: string;

  @ApiProperty()
  accepted_at!: Date;
}
```

### Step 4: Create Session DTOs

Create `src/modules/auth/dto/session.dto.ts`:

```typescript
import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class SessionDto {
  @ApiProperty({ description: 'JWT ID (jti)' })
  jti!: string;

  @ApiProperty({ description: 'When token was created' })
  created_at!: Date;

  @ApiProperty({ description: 'When token expires' })
  expires_at!: Date;

  @ApiProperty({ description: 'IP address', nullable: true })
  ip!: string | null;

  @ApiProperty({ description: 'User agent', nullable: true })
  user_agent!: string | null;

  @ApiProperty({ description: 'Device fingerprint hash', nullable: true })
  device_fingerprint!: string | null;

  @ApiProperty({ description: 'Is this the current session' })
  is_current!: boolean;
}

export class RevokeSessionDto {
  @ApiProperty({ description: 'JWT ID (jti) to revoke' })
  @IsString()
  jti!: string;
}
```

Update `src/modules/auth/dto/index.ts`:

```typescript
export * from './register.dto';
export * from './login.dto';
export * from './refresh-token.dto';
export * from './auth-response.dto';
export * from './otp-send.dto';
export * from './otp-verify.dto';
export * from './consent-create.dto';
export * from './session.dto';
```

### Step 5: Create OTP Service

Create `src/modules/auth/services/otp.service.ts`:

```typescript
import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan } from 'typeorm';
import { OtpCode, OtpChannel, OtpPurpose } from '../../../database/entities';
import { PasswordService } from './password.service';
import { AuthErrorCode } from '../auth.errors';
import * as crypto from 'crypto';

@Injectable()
export class OtpService {
  private readonly OTP_LENGTH = 6;
  private readonly OTP_TTL_MINUTES = 10;
  private readonly MAX_ATTEMPTS = 5;
  private readonly RATE_LIMIT_WINDOW_MINUTES = 15;
  private readonly RATE_LIMIT_MAX_SENDS = 3;

  constructor(
    @InjectRepository(OtpCode)
    private readonly otpRepo: Repository<OtpCode>,
    private readonly passwordService: PasswordService,
  ) {}

  /**
   * Generate a 6-digit OTP code
   */
  generateCode(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Create and store OTP
   */
  async createOtp(
    channel: OtpChannel,
    destination: string,
    purpose: OtpPurpose,
    userId: string | null,
    ip: string | null,
    userAgent: string | null,
  ): Promise<string> {
    // Check rate limit
    await this.checkRateLimit(destination);

    // Normalize destination
    const normalizedDestination = this.normalizeDestination(channel, destination);

    // Generate code and hash it
    const code = this.generateCode();
    const codeHash = this.passwordService.hashSha256(code);

    // Calculate expiration
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + this.OTP_TTL_MINUTES);

    // Invalidate old OTPs for same destination and purpose
    await this.invalidateOldOtps(normalizedDestination, purpose);

    // Create new OTP
    const otp = this.otpRepo.create({
      user_id: userId,
      channel,
      destination: normalizedDestination,
      code_hash: codeHash,
      purpose,
      expires_at: expiresAt,
      consumed_at: null,
      attempts: 0,
      ip,
      user_agent: userAgent,
    });

    await this.otpRepo.save(otp);

    return code; // Return plain code for sending
  }

  /**
   * Verify OTP code
   */
  async verifyOtp(
    destination: string,
    code: string,
    purpose: OtpPurpose,
  ): Promise<string | null> {
    const normalizedDestination = this.normalizeDestination(OtpChannel.EMAIL, destination);
    const codeHash = this.passwordService.hashSha256(code);

    // Find valid OTP
    const otp = await this.otpRepo.findOne({
      where: {
        destination: normalizedDestination,
        purpose,
        consumed_at: null,
        expires_at: MoreThan(new Date()),
      },
      order: { created_at: 'DESC' },
    });

    if (!otp) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.OTP_INVALID_OR_EXPIRED,
          message: 'Invalid or expired OTP code',
        },
      });
    }

    // Check max attempts
    if (otp.attempts >= this.MAX_ATTEMPTS) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.OTP_MAX_ATTEMPTS_EXCEEDED,
          message: 'Maximum verification attempts exceeded',
        },
      });
    }

    // Increment attempts
    otp.attempts++;
    await this.otpRepo.save(otp);

    // Verify code (constant-time comparison)
    if (!this.passwordService.constantTimeCompare(otp.code_hash, codeHash)) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.OTP_INVALID_OR_EXPIRED,
          message: 'Invalid OTP code',
        },
      });
    }

    // Mark as consumed
    otp.consumed_at = new Date();
    await this.otpRepo.save(otp);

    return otp.user_id;
  }

  /**
   * Check rate limit for OTP sends
   */
  private async checkRateLimit(destination: string): Promise<void> {
    const windowStart = new Date();
    windowStart.setMinutes(windowStart.getMinutes() - this.RATE_LIMIT_WINDOW_MINUTES);

    const recentCount = await this.otpRepo.count({
      where: {
        destination,
        created_at: MoreThan(windowStart),
      },
    });

    if (recentCount >= this.RATE_LIMIT_MAX_SENDS) {
      throw new BadRequestException({
        error: {
          code: AuthErrorCode.OTP_TOO_MANY_REQUESTS,
          message: `Too many OTP requests. Please try again in ${this.RATE_LIMIT_WINDOW_MINUTES} minutes.`,
        },
      });
    }
  }

  /**
   * Invalidate old OTPs
   */
  private async invalidateOldOtps(destination: string, purpose: OtpPurpose): Promise<void> {
    await this.otpRepo.update(
      {
        destination,
        purpose,
        consumed_at: null,
      },
      {
        consumed_at: new Date(), // Mark as consumed
      }
    );
  }

  /**
   * Normalize destination (lowercase email, E.164 phone)
   */
  private normalizeDestination(channel: OtpChannel, destination: string): string {
    if (channel === OtpChannel.EMAIL) {
      return destination.trim().toLowerCase();
    }
    // For SMS, ensure E.164 format (basic validation)
    return destination.trim().replace(/[^\d+]/g, '');
  }

  /**
   * Cleanup expired OTPs (maintenance job)
   */
  async cleanupExpiredOtps(): Promise<number> {
    const result = await this.otpRepo
      .createQueryBuilder()
      .delete()
      .where('expires_at < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }
}
```

### Step 6: Create Notification Interface & Adapters

Create `src/modules/auth/notifications/notification.interface.ts`:

```typescript
/**
 * Notification port interface
 */
export interface INotificationService {
  sendOtpEmail(destination: string, code: string): Promise<void>;
  sendOtpSms(destination: string, code: string): Promise<void>;
}
```

Create `src/modules/auth/notifications/console-notification.service.ts`:

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { INotificationService } from './notification.interface';

/**
 * Console notification adapter (for development)
 */
@Injectable()
export class ConsoleNotificationService implements INotificationService {
  private readonly logger = new Logger(ConsoleNotificationService.name);

  async sendOtpEmail(destination: string, code: string): Promise<void> {
    this.logger.log('='.repeat(60));
    this.logger.log('📧 EMAIL OTP');
    this.logger.log(`To: ${destination}`);
    this.logger.log(`Code: ${code}`);
    this.logger.log('='.repeat(60));
  }

  async sendOtpSms(destination: string, code: string): Promise<void> {
    this.logger.log('='.repeat(60));
    this.logger.log('📱 SMS OTP');
    this.logger.log(`To: ${destination}`);
    this.logger.log(`Code: ${code}`);
    this.logger.log('='.repeat(60));
  }
}
```

### Step 7: Create Legal Consent Service

Create `src/modules/auth/services/legal-consent.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LegalConsent, LegalDocumentType } from '../../../database/entities';

@Injectable()
export class LegalConsentService {
  constructor(
    @InjectRepository(LegalConsent)
    private readonly consentRepo: Repository<LegalConsent>,
  ) {}

  /**
   * Record user consent
   */
  async createConsent(
    userId: string,
    doc: LegalDocumentType,
    version: string,
    ip: string | null,
    userAgent: string | null,
  ): Promise<LegalConsent> {
    const consent = this.consentRepo.create({
      user_id: userId,
      doc,
      version,
      ip,
      user_agent: userAgent,
    });

    return this.consentRepo.save(consent);
  }

  /**
   * Get all user consents
   */
  async getUserConsents(userId: string): Promise<LegalConsent[]> {
    return this.consentRepo.find({
      where: { user_id: userId },
      order: { accepted_at: 'DESC' },
    });
  }

  /**
   * Check if user has accepted required documents
   */
  async hasRequiredConsents(
    userId: string,
    required: Array<{ doc: LegalDocumentType; version: string }>,
  ): Promise<boolean> {
    for (const req of required) {
      const consent = await this.consentRepo.findOne({
        where: {
          user_id: userId,
          doc: req.doc,
          version: req.version,
        },
      });

      if (!consent) {
        return false;
      }
    }

    return true;
  }

  /**
   * Get latest consent for a document type
   */
  async getLatestConsent(
    userId: string,
    doc: LegalDocumentType,
  ): Promise<LegalConsent | null> {
    return this.consentRepo.findOne({
      where: { user_id: userId, doc },
      order: { accepted_at: 'DESC' },
    });
  }
}
```

### Step 8: Create Audit Log Service

Create `src/modules/auth/services/audit-log.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '../../../database/entities';

export interface AuditLogData {
  actorUserId?: string | null;
  actorRole?: string | null;
  action: string;
  resourceType?: string | null;
  resourceId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
  metadata?: Record<string, any> | null;
}

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>,
  ) {}

  /**
   * Create audit log entry
   */
  async log(data: AuditLogData): Promise<AuditLog> {
    const log = this.auditLogRepo.create({
      actor_user_id: data.actorUserId || null,
      actor_role: data.actorRole || null,
      action: data.action,
      resource_type: data.resourceType || null,
      resource_id: data.resourceId || null,
      ip: data.ip || null,
      user_agent: data.userAgent || null,
      request_id: data.requestId || null,
      metadata: data.metadata || null,
    });

    return this.auditLogRepo.save(log);
  }

  /**
   * Get audit logs for a user
   */
  async getUserLogs(userId: string, limit: number = 100): Promise<AuditLog[]> {
    return this.auditLogRepo.find({
      where: { actor_user_id: userId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get audit logs by action
   */
  async getLogsByAction(action: string, limit: number = 100): Promise<AuditLog[]> {
    return this.auditLogRepo.find({
      where: { action },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }
}
```

### Step 9: Create Session Management Service

Create `src/modules/auth/services/session-management.service.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from '../../../database/entities';
import { SessionDto } from '../dto';
import { AuthErrorCode } from '../auth.errors';

@Injectable()
export class SessionManagementService {
  constructor(
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
  ) {}

  /**
   * List all active sessions for a user
   */
  async listUserSessions(userId: string, currentJti?: string): Promise<SessionDto[]> {
    const tokens = await this.refreshTokenRepo.find({
      where: {
        user_id: userId,
        is_revoked: false,
      },
      order: { created_at: 'DESC' },
    });

    return tokens
      .filter(token => new Date() < token.expires_at)
      .map(token => ({
        jti: token.jti,
        created_at: token.created_at,
        expires_at: token.expires_at,
        ip: token.ip,
        user_agent: token.user_agent,
        device_fingerprint: token.device_fingerprint,
        is_current: token.jti === currentJti,
      }));
  }

  /**
   * Revoke a specific session by JTI
   */
  async revokeSession(userId: string, jti: string): Promise<void> {
    const token = await this.refreshTokenRepo.findOne({
      where: { jti, user_id: userId },
    });

    if (!token) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.SESSION_NOT_FOUND,
          message: 'Session not found',
        },
      });
    }

    if (token.user_id !== userId) {
      throw new UnauthorizedException({
        error: {
          code: AuthErrorCode.SESSION_FORBIDDEN,
          message: 'Cannot revoke another user\'s session',
        },
      });
    }

    token.is_revoked = true;
    await this.refreshTokenRepo.save(token);
  }
}
```

### Step 10: Create Consent Enforcement Middleware

Create `src/modules/auth/middleware/consent-enforcement.middleware.ts`:

```typescript
import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { LegalConsentService } from '../services/legal-consent.service';
import { LegalDocumentType } from '../../../database/entities';
import { AppConfigService } from '../../../common/config/app-config.service';
import { AuthErrorCode } from '../auth.errors';

@Injectable()
export class ConsentEnforcementMiddleware implements NestMiddleware {
  constructor(
    private readonly legalConsentService: LegalConsentService,
    private readonly configService: AppConfigService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Skip if not authenticated or in development bypass mode
    if (!req.user || this.configService.isDevelopment) {
      return next();
    }

    const userId = (req.user as any).userId;

    // Check required consents
    const requiredConsents = [
      { doc: LegalDocumentType.TERMS, version: '1.0.0' }, // From config
      { doc: LegalDocumentType.KVKK, version: '1.0.0' },
    ];

    const hasConsents = await this.legalConsentService.hasRequiredConsents(
      userId,
      requiredConsents,
    );

    if (!hasConsents) {
      throw new ForbiddenException({
        error: {
          code: AuthErrorCode.CONSENT_REQUIRED,
          message: 'Required legal consents not accepted',
          details: {
            required: requiredConsents,
          },
        },
      });
    }

    next();
  }
}
```

### Step 11: Update Configuration

Add to `src/common/config/config.schema.ts`:

```typescript
// In AuthConfigSchema, add:
CONSENT_TERMS_VERSION: z.string().default('1.0.0'),
CONSENT_PRIVACY_VERSION: z.string().default('1.0.0'),
CONSENT_KVKK_VERSION: z.string().default('1.0.0'),
CONSENT_ENFORCEMENT_ENABLED: booleanString().default('true'),

// OTP settings
OTP_TTL_MINUTES: numberString(1, 60).default('10'),
OTP_MAX_ATTEMPTS: numberString(3, 10).default('5'),
OTP_RATE_LIMIT_WINDOW_MINUTES: numberString(1, 60).default('15'),
OTP_RATE_LIMIT_MAX_SENDS: numberString(1, 10).default('3'),
```

### Step 12: Update Auth Module

Replace `src/modules/auth/auth.module.ts` to include all new services:

```typescript
import { Module, MiddlewareConsumer } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  User,
  RefreshToken,
  FailedLoginAttempt,
  OtpCode,
  LegalConsent,
  AuditLog,
} from '../../database/entities';
import {
  PasswordService,
  JwtTokenService,
  RefreshTokenService,
  DeviceFingerprintService,
  OtpService,
  LegalConsentService,
  AuditLogService,
  SessionManagementService,
} from './services';
import { ConsoleNotificationService } from './notifications/console-notification.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { ConsentEnforcementMiddleware } from './middleware/consent-enforcement.middleware';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      RefreshToken,
      FailedLoginAttempt,
      OtpCode,
      LegalConsent,
      AuditLog,
    ]),
    PassportModule,
    JwtModule.register({}),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    JwtTokenService,
    RefreshTokenService,
    DeviceFingerprintService,
    OtpService,
    LegalConsentService,
    AuditLogService,
    SessionManagementService,
    ConsoleNotificationService,
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    RolesGuard,
  ],
  exports: [
    AuthService,
    JwtTokenService,
    PasswordService,
    AuditLogService,
  ],
})
export class AuthModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ConsentEnforcementMiddleware)
      .forRoutes('*'); // Apply to all routes (checks auth internally)
  }
}
```

### Step 13: Add New Endpoints to Controller

Add to `src/modules/auth/auth.controller.ts`:

```typescript
// Add these imports
import { SendOtpDto, VerifyOtpDto, CreateConsentDto, ConsentResponseDto, SessionDto, RevokeSessionDto } from './dto';
import { OtpService } from './services/otp.service';
import { ConsoleNotificationService } from './notifications/console-notification.service';
import { LegalConsentService } from './services/legal-consent.service';
import { SessionManagementService } from './services/session-management.service';
import { AuditLogService } from './services/audit-log.service';

// Inject services in constructor
constructor(
  private readonly authService: AuthService,
  private readonly otpService: OtpService,
  private readonly notificationService: ConsoleNotificationService,
  private readonly legalConsentService: LegalConsentService,
  private readonly sessionService: SessionManagementService,
  private readonly auditLogService: AuditLogService,
  private readonly deviceFingerprintService: DeviceFingerprintService,
) {}

// Add these endpoints:

@Post('otp/send')
@Public()
@Throttle({ default: { limit: 3, ttl: 900000 } }) // 3 per 15 minutes
@HttpCode(HttpStatus.NO_CONTENT)
@ApiOperation({ summary: 'Send OTP code' })
@ApiResponse({ status: 204, description: 'OTP sent successfully' })
@ApiResponse({ status: 429, description: 'Too many requests' })
async sendOtp(@Body() dto: SendOtpDto, @Req() req: Request): Promise<void> {
  const ip = this.deviceFingerprintService.getIp(req);
  const userAgent = this.deviceFingerprintService.getUserAgent(req);

  const code = await this.otpService.createOtp(
    dto.channel,
    dto.destination,
    dto.purpose,
    null, // user_id
    ip,
    userAgent,
  );

  // Send OTP via appropriate channel
  if (dto.channel === OtpChannel.EMAIL) {
    await this.notificationService.sendOtpEmail(dto.destination, code);
  } else {
    await this.notificationService.sendOtpSms(dto.destination, code);
  }

  // Audit log
  await this.auditLogService.log({
    action: 'OTP_SEND',
    resourceType: 'OTP',
    ip,
    userAgent,
    metadata: { channel: dto.channel, purpose: dto.purpose },
  });
}

@Post('otp/verify')
@Public()
@HttpCode(HttpStatus.OK)
@ApiOperation({ summary: 'Verify OTP and login' })
@ApiResponse({ status: 200, description: 'OTP verified', type: AuthResponseDto })
@ApiResponse({ status: 401, description: 'Invalid or expired OTP' })
async verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request): Promise<AuthResponseDto> {
  const userId = await this.otpService.verifyOtp(dto.destination, dto.code, dto.purpose);

  // If no user ID (signup), create user here or handle accordingly
  // For now, assume user exists

  if (!userId) {
    throw new UnauthorizedException('User not found');
  }

  const user = await this.authService.findUserById(userId);
  const tokens = await this.authService.generateTokenPairForUser(user, req);

  // Audit log
  const ip = this.deviceFingerprintService.getIp(req);
  const userAgent = this.deviceFingerprintService.getUserAgent(req);
  
  await this.auditLogService.log({
    actorUserId: userId,
    actorRole: user.role,
    action: 'OTP_LOGIN_SUCCESS',
    resourceType: 'USER',
    resourceId: userId,
    ip,
    userAgent,
  });

  return tokens;
}

@Post('consents')
@ApiBearerAuth()
@HttpCode(HttpStatus.CREATED)
@ApiOperation({ summary: 'Accept legal consent' })
@ApiResponse({ status: 201, description: 'Consent recorded', type: ConsentResponseDto })
async createConsent(
  @Body() dto: CreateConsentDto,
  @CurrentUser() user: any,
  @Req() req: Request,
): Promise<ConsentResponseDto> {
  const ip = this.deviceFingerprintService.getIp(req);
  const userAgent = this.deviceFingerprintService.getUserAgent(req);

  const consent = await this.legalConsentService.createConsent(
    user.userId,
    dto.doc,
    dto.version,
    ip,
    userAgent,
  );

  // Audit log
  await this.auditLogService.log({
    actorUserId: user.userId,
    actorRole: user.role,
    action: 'CONSENT_ACCEPTED',
    resourceType: 'CONSENT',
    resourceId: consent.id,
    ip,
    userAgent,
    metadata: { doc: dto.doc, version: dto.version },
  });

  return {
    id: consent.id,
    doc: consent.doc,
    version: consent.version,
    accepted_at: consent.accepted_at,
  };
}

@Get('consents')
@ApiBearerAuth()
@ApiOperation({ summary: 'Get user consents' })
@ApiResponse({ status: 200, description: 'User consents', type: [ConsentResponseDto] })
async getConsents(@CurrentUser() user: any): Promise<ConsentResponseDto[]> {
  const consents = await this.legalConsentService.getUserConsents(user.userId);

  return consents.map(c => ({
    id: c.id,
    doc: c.doc,
    version: c.version,
    accepted_at: c.accepted_at,
  }));
}

@Get('sessions')
@ApiBearerAuth()
@ApiOperation({ summary: 'List active sessions' })
@ApiResponse({ status: 200, description: 'Active sessions', type: [SessionDto] })
async getSessions(@CurrentUser() user: any): Promise<SessionDto[]> {
  return this.sessionService.listUserSessions(user.userId, user.jti);
}

@Post('sessions/revoke')
@ApiBearerAuth()
@HttpCode(HttpStatus.NO_CONTENT)
@ApiOperation({ summary: 'Revoke specific session' })
@ApiResponse({ status: 204, description: 'Session revoked' })
async revokeSession(
  @Body() dto: RevokeSessionDto,
  @CurrentUser() user: any,
  @Req() req: Request,
): Promise<void> {
  await this.sessionService.revokeSession(user.userId, dto.jti);

  // Audit log
  const ip = this.deviceFingerprintService.getIp(req);
  const userAgent = this.deviceFingerprintService.getUserAgent(req);

  await this.auditLogService.log({
    actorUserId: user.userId,
    actorRole: user.role,
    action: 'SESSION_REVOKED',
    resourceType: 'SESSION',
    resourceId: dto.jti,
    ip,
    userAgent,
  });
}

// Update existing logout and logout-all to add audit logs
```

### Step 14: Add Helper Methods to AuthService

Add to `src/modules/auth/auth.service.ts`:

```typescript
/**
 * Find user by ID
 */
async findUserById(userId: string): Promise<User> {
  const user = await this.userRepo.findOne({ where: { id: userId } });
  
  if (!user) {
    throw new UnauthorizedException({
      error: {
        code: AuthErrorCode.USER_NOT_FOUND,
        message: 'User not found',
      },
    });
  }

  return user;
}

/**
 * Generate token pair for user (public method)
 */
async generateTokenPairForUser(user: User, req: Request): Promise<AuthResponseDto> {
  return this.generateTokenPair(user, req);
}
```

### Step 15: Update Services Index

Update `src/modules/auth/services/index.ts`:

```typescript
export * from './password.service';
export * from './jwt-token.service';
export * from './device-fingerprint.service';
export * from './refresh-token.service';
export * from './otp.service';
export * from './legal-consent.service';
export * from './audit-log.service';
export * from './session-management.service';
```

## 🧪 Testing

Create integration test `src/modules/auth/auth-otp.spec.ts`:

```typescript
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';

describe('Auth OTP Flow (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      // ... setup
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  it('should send OTP via email', () => {
    return request(app.getHttpServer())
      .post('/auth/otp/send')
      .send({
        channel: 'EMAIL',
        destination: 'test@example.com',
        purpose: 'LOGIN',
      })
      .expect(204);
  });

  it('should verify OTP and return tokens', async () => {
    // Send OTP first
    await request(app.getHttpServer())
      .post('/auth/otp/send')
      .send({
        channel: 'EMAIL',
        destination: 'test@example.com',
        purpose: 'LOGIN',
      });

    // Verify (you'll need to mock or extract the code)
    return request(app.getHttpServer())
      .post('/auth/otp/verify')
      .send({
        destination: 'test@example.com',
        code: '123456',
        purpose: 'LOGIN',
      })
      .expect(200)
      .expect(res => {
        expect(res.body).toHaveProperty('access_token');
        expect(res.body).toHaveProperty('refresh_token');
      });
  });

  // More tests...
});
```

## 📝 Summary

This implementation adds:

1. ✅ **OTP System** - Email/SMS verification with rate limiting
2. ✅ **Session Management** - List and revoke active sessions
3. ✅ **Legal Consent** - Track TERMS/PRIVACY/KVKK acceptance
4. ✅ **Audit Logging** - Comprehensive audit trail
5. ✅ **Consent Enforcement** - Middleware to require consents
6. ✅ **Notification System** - Console adapters (production-ready interface)

## 🚀 Next Steps

1. Start PostgreSQL
2. Generate and run migration
3. Test OTP flow
4. Test session management
5. Test consent tracking
6. Review audit logs
7. Implement production notification adapters (SMTP, Twilio)

See `AUTH_QUICK_START.md` for environment setup.
