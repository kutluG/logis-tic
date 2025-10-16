import { Module , ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppConfigModule } from './common/config';
import { AllExceptionsFilter } from './common/filters';
import { RequestIdMiddleware } from './common/middleware';
import { dataSourceOptions } from './database/datasource';

// Infrastructure
import { RedisModule } from './infra/redis/redis.module';
import { StorageModule } from './infra/storage/storage.module';
import { JobsModule } from './jobs/jobs.module';

// Health
import { HealthModule } from './health/health.module';

// Feature modules
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { BidsModule } from './modules/bids/bids.module';
import { CompaniesModule } from './modules/companies/companies.module';
import { ContractsModule } from './modules/contracts/contracts.module';
import { DisputesModule } from './modules/disputes/disputes.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { PayoutsModule } from './modules/payouts/payouts.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { ShipmentsModule } from './modules/shipments/shipments.module';
import { TrackingModule } from './modules/tracking/tracking.module';
import { UsersModule } from './modules/users/users.module';

import type { MiddlewareConsumer, NestModule } from '@nestjs/common';

@Module({
  imports: [
    // Core
    AppConfigModule,
    
    // Database
    TypeOrmModule.forRoot(dataSourceOptions),
    
    // Infrastructure
    RedisModule,
    StorageModule,
    JobsModule,
    
    // Health
    HealthModule,
    
    // Feature modules
    AuthModule,
    UsersModule,
    CompaniesModule,
    ShipmentsModule,
    BidsModule,
    ContractsModule,
    TrackingModule,
    PaymentsModule,
    PayoutsModule,
    DisputesModule,
    NotificationsModule,
    AdminModule,
    ReportingModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true,
          transformOptions: {
            enableImplicitConversion: true,
          },
        }),
    },
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
