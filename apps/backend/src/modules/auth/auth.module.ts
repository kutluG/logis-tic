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
