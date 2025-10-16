#!/usr/bin/env node

/**
 * Export OpenAPI Specification
 * 
 * This script generates the OpenAPI JSON specification file from the NestJS application.
 * It's designed to run during the build process to create a static OpenAPI spec file.
 * 
 * Usage:
 *   node scripts/export-openapi.js
 * 
 * Output:
 *   openapi/openapi.json
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { exportOpenApiSpec } from '../src/docs/swagger';
import * as path from 'path';

async function bootstrap() {
  console.log('📝 Generating OpenAPI specification...');
  
  try {
    // Create NestJS application (without starting the server)
    const app = await NestFactory.create(AppModule, {
      logger: false, // Suppress logs during generation
    });

    // Export OpenAPI spec to file
    const outputPath = path.join(process.cwd(), 'openapi', 'openapi.json');
    exportOpenApiSpec(app, outputPath);

    // Close the application
    await app.close();

    console.log('✅ OpenAPI specification generated successfully!');
    console.log(`📄 Location: ${outputPath}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to generate OpenAPI specification:', error);
    process.exit(1);
  }
}

bootstrap();
