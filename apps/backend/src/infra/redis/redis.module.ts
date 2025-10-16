import { Module, Global } from '@nestjs/common';
import { AppConfigModule } from '../../common/config';
import { RedisService } from './redis.service';

/**
 * Redis module - provides ioredis client and distributed lock helper
 * Marked as Global so it can be used throughout the application
 */
@Global()
@Module({
  imports: [AppConfigModule],
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
