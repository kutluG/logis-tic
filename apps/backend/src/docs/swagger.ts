import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Swagger/OpenAPI configuration
 * 
 * This module configures Swagger documentation for the API, including:
 * - Interactive Swagger UI at /docs
 * - JSON spec at /docs-json
 * - OpenAPI 3.0 specification
 * - Security schemes (Bearer JWT)
 * - API tags for all modules
 */

/**
 * Configure Swagger documentation
 * @param app NestJS application instance
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Logistic API')
    .setDescription(
      'Logistic marketplace API for connecting shippers with carriers. ' +
      'This API provides endpoints for shipment management, bidding, ' +
      'contract execution, tracking, payments, and more.'
    )
    .setVersion('1.0.0')
    .setContact(
      'Logistic Support',
      'https://logistic.com',
      'support@logistic.com'
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Local Development')
    .addServer('https://api-staging.logistic.com', 'Staging')
    .addServer('https://api.logistic.com', 'Production')
    
    // Security scheme: Bearer JWT
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth'
    )
    
    // API Tags (organized by bounded context)
    .addTag('health', 'Health Check & System Status')
    .addTag('auth', 'Authentication & Authorization')
    .addTag('users', 'User Management')
    .addTag('companies', 'Company Management (Shippers & Carriers)')
    .addTag('shipments', 'Shipment Management')
    .addTag('bids', 'Bid Management')
    .addTag('contracts', 'Contract Management')
    .addTag('tracking', 'Shipment Tracking')
    .addTag('payments', 'Payment Processing')
    .addTag('payouts', 'Payout Management')
    .addTag('disputes', 'Dispute Resolution')
    .addTag('notifications', 'Notifications')
    .addTag('admin', 'Admin Operations')
    .addTag('reporting', 'Reports & Analytics')
    .build();

  // Create OpenAPI document
  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey: string, methodKey: string) => {
      // Generate operation IDs like: "UsersController_findAll"
      return `${controllerKey}_${methodKey}`;
    },
  });

  // Setup Swagger UI at /docs
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Remember authorization token
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none', // Collapse all sections by default
      filter: true, // Enable search/filter
      tryItOutEnabled: true, // Enable "Try it out" by default
    },
    customSiteTitle: 'Logistic API Documentation',
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info { margin-top: 20px; }
    `,
  });

  // Setup JSON endpoint at /docs-json
  SwaggerModule.setup('docs-json', app, document, {
    jsonDocumentUrl: 'docs-json',
    yamlDocumentUrl: 'docs-yaml',
  });
}

/**
 * Export OpenAPI specification to file
 * @param app NestJS application instance
 * @param outputPath Path to output file (default: ./openapi/openapi.json)
 */
export function exportOpenApiSpec(
  app: INestApplication,
  outputPath: string = './openapi/openapi.json'
): void {
  const config = new DocumentBuilder()
    .setTitle('Logistic API')
    .setDescription(
      'Logistic marketplace API for connecting shippers with carriers. ' +
      'This API provides endpoints for shipment management, bidding, ' +
      'contract execution, tracking, payments, and more.'
    )
    .setVersion('1.0.0')
    .setContact(
      'Logistic Support',
      'https://logistic.com',
      'support@logistic.com'
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Local Development')
    .addServer('https://api-staging.logistic.com', 'Staging')
    .addServer('https://api.logistic.com', 'Production')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth'
    )
    .addTag('health', 'Health Check & System Status')
    .addTag('auth', 'Authentication & Authorization')
    .addTag('users', 'User Management')
    .addTag('companies', 'Company Management (Shippers & Carriers)')
    .addTag('shipments', 'Shipment Management')
    .addTag('bids', 'Bid Management')
    .addTag('contracts', 'Contract Management')
    .addTag('tracking', 'Shipment Tracking')
    .addTag('payments', 'Payment Processing')
    .addTag('payouts', 'Payout Management')
    .addTag('disputes', 'Dispute Resolution')
    .addTag('notifications', 'Notifications')
    .addTag('admin', 'Admin Operations')
    .addTag('reporting', 'Reports & Analytics')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Ensure output directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Write OpenAPI spec to file
  fs.writeFileSync(
    outputPath,
    JSON.stringify(document, null, 2),
    'utf-8'
  );

  console.log(`✅ OpenAPI specification exported to: ${outputPath}`);
}
