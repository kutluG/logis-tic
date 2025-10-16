import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppConfigService } from './app-config.service';
import { validateConfig } from './config.schema';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateConfig,
      envFilePath: ['.env.local', '.env'],
    }),
  ],
  providers: [ConfigService, AppConfigService],
  exports: [AppConfigService, ConfigService],
})
export class AppConfigModule {}
