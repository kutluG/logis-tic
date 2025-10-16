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
