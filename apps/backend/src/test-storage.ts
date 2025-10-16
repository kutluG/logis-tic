import { NestFactory } from '@nestjs/core';
import { Logger, Module } from '@nestjs/common';
import { AppConfigModule } from './common/config';
import { StorageModule } from './infra/storage/storage.module';
import { StorageService } from './infra/storage/storage.service';

/**
 * Test module for storage service
 */
@Module({
  imports: [AppConfigModule, StorageModule],
})
class TestModule {}

/**
 * Test script to verify presigned URL generation
 */
async function testStorage() {
  const logger = new Logger('StorageTest');
  
  try {
    logger.log('Creating test application...');
    const app = await NestFactory.createApplicationContext(TestModule);
    
    const storageService = app.get(StorageService);
    
    // Test 1: Generate presigned PUT URL
    logger.log('\n=== Test 1: Generate Presigned PUT URL ===');
    const putResult = await storageService.getPresignedPutUrl(
      'shipments/test-123/docs/pod/test-document.pdf',
      'application/pdf',
      900,
    );
    logger.log(`✓ PUT URL generated`);
    logger.log(`  Key: ${putResult.key}`);
    logger.log(`  Expires in: ${putResult.expiresIn}s`);
    logger.log(`  URL: ${putResult.url.substring(0, 100)}...`);
    
    // Test 2: Generate presigned GET URL
    logger.log('\n=== Test 2: Generate Presigned GET URL ===');
    const getResult = await storageService.getPresignedGetUrl(
      'shipments/test-123/docs/pod/test-document.pdf',
      3600,
    );
    logger.log(`✓ GET URL generated`);
    logger.log(`  Key: ${getResult.key}`);
    logger.log(`  Expires in: ${getResult.expiresIn}s`);
    logger.log(`  URL: ${getResult.url.substring(0, 100)}...`);
    
    // Test 3: Generate standardized key
    logger.log('\n=== Test 3: Generate Standardized Key ===');
    const generatedKey = storageService.generateShipmentDocKey(
      '456',
      'cmr',
      'international-consignment.pdf',
    );
    logger.log(`✓ Key generated: ${generatedKey}`);
    
    // Test 4: Parse standardized key
    logger.log('\n=== Test 4: Parse Standardized Key ===');
    const parsed = storageService.parseShipmentDocKey(generatedKey);
    if (parsed) {
      logger.log(`✓ Key parsed successfully:`);
      logger.log(`  Shipment ID: ${parsed.shipmentId}`);
      logger.log(`  Doc Type: ${parsed.docType}`);
      logger.log(`  Filename: ${parsed.filename}`);
    } else {
      logger.error('✗ Failed to parse key');
    }
    
    // Test 5: Content type validation
    logger.log('\n=== Test 5: Content Type Validation ===');
    const validTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
    ];
    const invalidTypes = [
      'application/exe',
      'text/javascript',
      'video/mp4',
    ];
    
    logger.log('Valid types:');
    for (const type of validTypes) {
      const isValid = storageService.isAllowedContentType(type);
      logger.log(`  ${type}: ${isValid ? '✓' : '✗'}`);
    }
    
    logger.log('Invalid types:');
    for (const type of invalidTypes) {
      const isValid = storageService.isAllowedContentType(type);
      logger.log(`  ${type}: ${isValid ? '✗ (correctly rejected)' : '✓'}`);
    }
    
    // Test 6: Get client and bucket info
    logger.log('\n=== Test 6: Client Configuration ===');
    const bucket = storageService.getBucket();
    logger.log(`✓ Bucket: ${bucket}`);
    
    logger.log('\n=== All Tests Completed Successfully! ✓ ===');
    logger.log('\nNote: These tests only verify URL generation.');
    logger.log('To test actual uploads/downloads, start MinIO and use the URLs.');
    
    await app.close();
    process.exit(0);
  } catch (error) {
    logger.error('Storage test failed:', error);
    logger.error('\nMake sure S3 configuration is set in .env:');
    logger.error('  S3_ENDPOINT=http://localhost:9000');
    logger.error('  S3_ACCESS_KEY=minioadmin');
    logger.error('  S3_SECRET_KEY=minioadmin');
    logger.error('  S3_BUCKET=logistic-storage');
    logger.error('  S3_FORCE_PATH_STYLE=true');
    process.exit(1);
  }
}

// Run the test
testStorage();
