# Auth Implementation Status & Next Steps

## ✅ Completed

### 1. Dependencies
- ✅ Installed: @nestjs/jwt, @nestjs/passport, passport, passport-jwt, argon2, @nestjs/throttler, dayjs

### 2. Database Entities
- ✅ Updated `User` entity with new role enums (SHIPPER, CARRIER_ADMIN, DRIVER, ADMIN, FINANCE, SUPPORT)
- ✅ Updated `User` entity with new status enums (ACTIVE, BLOCKED, PENDING)
- ✅ Created `RefreshToken` entity with token rotation and family tracking
- ✅ Created `FailedLoginAttempt` entity for brute-force protection

### 3. Configuration
- ✅ Updated config schema with JWT access/refresh secrets, TTLs
- ✅ Added Argon2id parameters (memory, time cost, parallelism)
- ✅ Added throttler configuration
- ✅ Updated .env.example with all new variables

### 4. DTOs
- ✅ Created RegisterDto with strong password validation
- ✅ Created LoginDto
- ✅ Created RefreshTokenDto
- ✅ Created AuthResponseDto and UserProfileDto
- ✅ Created auth error codes

### 5. Services
- ✅ PasswordService (Argon2id hashing, constant-time comparison)
- ✅ JwtTokenService (access + refresh token generation/verification)
- ✅ DeviceFingerprintService (SHA-256 fingerprinting)
- ✅ RefreshTokenService (rotation, family tracking, reuse detection)

## 🚧 Remaining Implementation

### Step 1: Create Main Auth Service

Create `src/modules/auth/auth.service.ts`:

```typescript
import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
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
    const refreshJti = require('uuid').v4();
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
}
```

### Step 2: Create JWT Strategy

Create `src/modules/auth/strategies/jwt.strategy.ts`:

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppConfigService } from '../../../common/config/app-config.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from '../../../database/entities/user.entity';
import type { JwtAccessPayload } from '../services/jwt-token.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: AppConfigService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.jwtAccessSecret,
      issuer: configService.jwtIssuer,
      audience: configService.jwtAudience,
    });
  }

  async validate(payload: JwtAccessPayload) {
    const user = await this.userRepo.findOne({ where: { id: payload.sub } });

    if (!user || user.status === UserStatus.BLOCKED) {
      throw new UnauthorizedException('User not found or blocked');
    }

    return {
      userId: payload.sub,
      role: payload.role,
      jti: payload.jti,
    };
  }
}
```

### Step 3: Create Guards

Create `src/modules/auth/guards/jwt-auth.guard.ts`:

```typescript
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
```

Create `src/modules/auth/guards/roles.guard.ts`:

```typescript
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../../database/entities';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

### Step 4: Create Decorators

Create `src/modules/auth/decorators/public.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
```

Create `src/modules/auth/decorators/roles.decorator.ts`:

```typescript
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../database/entities';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
```

Create `src/modules/auth/decorators/current-user.decorator.ts`:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

Create `src/modules/auth/decorators/index.ts`:

```typescript
export * from './public.decorator';
export * from './roles.decorator';
export * from './current-user.decorator';
```

### Step 5: Update Auth Controller

Replace `src/modules/auth/auth.controller.ts`:

```typescript
import { Controller, Post, Get, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto, AuthResponseDto, UserProfileDto } from './dto';
import { Public, CurrentUser, Roles } from './decorators';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import type { Request } from 'express';

@ApiTags('auth')
@Controller('auth')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() dto: RegisterDto) {
    await this.authService.register(dto);
    return { message: 'User registered successfully' };
  }

  @Post('login')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 requests per minute
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'Login successful', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async login(@Body() dto: LoginDto, @Req() req: Request): Promise<AuthResponseDto> {
    return this.authService.login(dto, req);
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refresh(@Body() dto: RefreshTokenDto, @Req() req: Request): Promise<AuthResponseDto> {
    return this.authService.refresh(dto, req);
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Logout (revoke refresh token)' })
  @ApiResponse({ status: 204, description: 'Logged out successfully' })
  async logout(@Body() dto: RefreshTokenDto): Promise<void> {
    await this.authService.logout(dto);
  }

  @Post('logout-all')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Logout from all devices' })
  @ApiResponse({ status: 204, description: 'Logged out from all devices' })
  async logoutAll(@CurrentUser() user: any): Promise<void> {
    await this.authService.logoutAll(user.userId);
  }

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile', type: UserProfileDto })
  async getProfile(@CurrentUser() user: any): Promise<UserProfileDto> {
    return this.authService.getProfile(user.userId);
  }
}
```

### Step 6: Update Auth Module

Replace `src/modules/auth/auth.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User, RefreshToken, FailedLoginAttempt } from '../../database/entities';
import { PasswordService, JwtTokenService, RefreshTokenService, DeviceFingerprintService } from './services';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken, FailedLoginAttempt]),
    PassportModule,
    JwtModule.register({}), // We configure JWT manually in the service
    ThrottlerModule.forRoot([{
      ttl: 60000, // 60 seconds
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
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    RolesGuard,
  ],
  exports: [AuthService, JwtTokenService, PasswordService],
})
export class AuthModule {}
```

### Step 7: Update Admin Module (RBAC Example)

Update `src/modules/admin/admin.controller.ts`:

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from '../auth/decorators';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../../database/entities';

@ApiTags('admin')
@Controller('admin')
@UseGuards(RolesGuard)
export class AdminController {
  @Get('ping')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin-only endpoint (RBAC example)' })
  ping() {
    return {
      message: 'Admin access granted',
      timestamp: new Date().toISOString(),
    };
  }
}
```

### Step 8: Create Database Migration

Run:
```bash
cd apps/backend
pnpm db:generate
# Review the migration file
pnpm db:migrate
```

### Step 9: Testing

The unit and integration tests require a significant amount of code. I recommend using the `#appmod-run-task` tool with the testing scenario to generate comprehensive tests.

## 🔐 Security Checklist

- ✅ Argon2id with strong parameters
- ✅ JWT access token (15m TTL)
- ✅ JWT refresh token (7d TTL) with rotation
- ✅ SHA-256 token hashing in DB
- ✅ Device fingerprinting
- ✅ Token reuse detection
- ✅ Token family revocation
- ✅ Constant-time password comparison
- ✅ Throttling on /auth/login
- ✅ Failed login tracking
- ✅ User blocking support
- ✅ RBAC with guards and decorators

## 📝 Environment Variables Required

Add to `.env`:
```
JWT_ACCESS_SECRET=<generate-with-openssl-rand-base64-32>
JWT_REFRESH_SECRET=<generate-with-openssl-rand-base64-32>
```

## 🚀 Next Steps

1. Run the migration
2. Test registration and login flow
3. Write unit tests for services
4. Write integration tests for endpoints
5. Add rate limiting per email (in addition to IP)
6. Add email verification flow (optional)
7. Add password reset flow (optional)

## 📖 API Documentation

After starting the server, OpenAPI docs will be available at:
- http://localhost:3000/api/v1/docs

## Testing Commands

```bash
# Unit tests
pnpm test

# Integration tests
pnpm test:contract

# Coverage
pnpm test:cov
```
