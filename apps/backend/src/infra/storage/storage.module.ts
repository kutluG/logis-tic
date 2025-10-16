import { Module, Global } from '@nestjs/common';
import { AppConfigModule } from '../../common/config';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';

/**
 * Storage module - provides S3-compatible object storage with presigned URLs
 * Marked as Global so it can be used throughout the application
 */
@Global()
@Module({
  imports: [AppConfigModule],
  controllers: [StorageController],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
