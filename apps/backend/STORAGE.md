# Object Storage Module with Presigned URL Support

This module provides S3-compatible object storage capabilities with presigned URL support for secure file uploads and downloads. Perfect for handling documents like PODs, CMRs, and invoices.

## Overview

- **AWS S3 SDK v3** compatible client
- Presigned URLs for secure uploads and downloads
- Standardized folder conventions for shipment documents
- Support for AWS S3, MinIO, LocalStack, and other S3-compatible services
- Content type validation
- Global module available throughout the application

## Architecture

### Storage Service (`infra/storage/storage.service.ts`)

**Features:**
- S3 client initialization with custom endpoint support
- Presigned PUT URLs (for uploads)
- Presigned GET URLs (for downloads)
- Standardized key generation for shipment documents
- Content type validation
- Key parsing utilities

### Storage Controller (`infra/storage/storage.controller.ts`)

**Endpoints:**
- `POST /api/v1/storage/presign` - Generate presigned PUT URL
- `POST /api/v1/storage/presign-get` - Generate presigned GET URL
- `POST /api/v1/storage/generate-key` - Generate standardized object key
- `GET /api/v1/storage/key-info/:key` - Parse object key information

## Folder Convention

All shipment documents follow this structure:
```
shipments/{shipmentId}/docs/{docType}/{uuid}.ext
```

### Examples
- `shipments/123/docs/pod/1696176000000-abc123.pdf`
- `shipments/456/docs/cmr/1696176001000-def456.pdf`
- `shipments/789/docs/invoice/1696176002000-ghi789.pdf`

### Document Types
- `pod` - Proof of Delivery
- `cmr` - CMR (International Consignment Note)
- `invoice` - Invoice documents
- `customs` - Customs documents
- `packing-list` - Packing lists
- `other` - Other documents

## Configuration

### Environment Variables

```env
# For AWS S3 (production)
S3_REGION=us-east-1
S3_ACCESS_KEY=your-aws-access-key
S3_SECRET_KEY=your-aws-secret-key
S3_BUCKET=logistic-storage

# For MinIO (local development)
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=logistic-storage
S3_FORCE_PATH_STYLE=true
```

### Configuration Details

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `S3_ENDPOINT` | No | - | Custom endpoint for MinIO/LocalStack |
| `S3_REGION` | Yes | us-east-1 | AWS region or MinIO region |
| `S3_ACCESS_KEY` | No* | - | S3 access key |
| `S3_SECRET_KEY` | No* | - | S3 secret key |
| `S3_BUCKET` | Yes | logistic-storage | Bucket name |
| `S3_FORCE_PATH_STYLE` | No | false | Use path-style URLs (required for MinIO) |

*Credentials are optional if using IAM roles (AWS) or public buckets

## Usage Examples

### 1. Generate Presigned PUT URL (Upload)

**Request:**
```bash
POST /api/v1/storage/presign
Content-Type: application/json

{
  "path": "shipments/123/docs/pod/1696176000000-abc123.pdf",
  "contentType": "application/pdf",
  "expiresIn": 900
}
```

**Response:**
```json
{
  "putUrl": "https://logistic-storage.s3.amazonaws.com/shipments/123/docs/pod/1696176000000-abc123.pdf?X-Amz-Algorithm=...",
  "key": "shipments/123/docs/pod/1696176000000-abc123.pdf",
  "expiresIn": 900
}
```

**Client Upload:**
```typescript
const response = await fetch('/api/v1/storage/presign', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    path: 'shipments/123/docs/pod/1696176000000-abc123.pdf',
    contentType: 'application/pdf',
    expiresIn: 900
  })
});

const { putUrl, key } = await response.json();

// Upload file directly to S3
await fetch(putUrl, {
  method: 'PUT',
  body: fileData,
  headers: {
    'Content-Type': 'application/pdf'
  }
});
```

### 2. Generate Presigned GET URL (Download)

**Request:**
```bash
POST /api/v1/storage/presign-get
Content-Type: application/json

{
  "key": "shipments/123/docs/pod/1696176000000-abc123.pdf",
  "expiresIn": 3600
}
```

**Response:**
```json
{
  "getUrl": "https://logistic-storage.s3.amazonaws.com/shipments/123/docs/pod/1696176000000-abc123.pdf?X-Amz-Algorithm=...",
  "key": "shipments/123/docs/pod/1696176000000-abc123.pdf",
  "expiresIn": 3600
}
```

### 3. Generate Standardized Key

**Request:**
```bash
POST /api/v1/storage/generate-key
Content-Type: application/json

{
  "shipmentId": "123",
  "docType": "pod",
  "filename": "proof-of-delivery.pdf"
}
```

**Response:**
```json
{
  "key": "shipments/123/docs/pod/1696176000000-abc123.pdf"
}
```

### 4. Using Storage Service in Code

```typescript
import { Injectable } from '@nestjs/common';
import { StorageService } from './infra/storage';

@Injectable()
export class ShipmentsService {
  constructor(private readonly storageService: StorageService) {}

  async generateDocumentUploadUrl(
    shipmentId: string,
    docType: string,
    filename: string,
  ) {
    // Generate standardized key
    const key = this.storageService.generateShipmentDocKey(
      shipmentId,
      docType,
      filename,
    );

    // Generate presigned PUT URL
    const result = await this.storageService.getPresignedPutUrl(
      key,
      'application/pdf',
      900, // 15 minutes
    );

    return {
      uploadUrl: result.url,
      key: result.key,
      expiresIn: result.expiresIn,
    };
  }

  async getDocumentDownloadUrl(key: string) {
    const result = await this.storageService.getPresignedGetUrl(key, 3600);
    return {
      downloadUrl: result.url,
      expiresIn: result.expiresIn,
    };
  }
}
```

## Allowed Content Types

The following content types are allowed for document uploads:

- `application/pdf` - PDF documents
- `image/jpeg`, `image/jpg` - JPEG images
- `image/png` - PNG images
- `image/webp` - WebP images
- `application/msword` - Word documents (.doc)
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` - Word documents (.docx)
- `application/vnd.ms-excel` - Excel spreadsheets (.xls)
- `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` - Excel spreadsheets (.xlsx)

## MinIO Setup (Local Development)

### Docker Compose

Add MinIO to your `docker-compose.yml`:

```yaml
minio:
  image: minio/minio:latest
  container_name: logistic-minio
  ports:
    - '9000:9000'
    - '9001:9001'
  environment:
    MINIO_ROOT_USER: minioadmin
    MINIO_ROOT_PASSWORD: minioadmin
  volumes:
    - minio_data:/data
  command: server /data --console-address ":9001"
  healthcheck:
    test: ["CMD", "mc", "ready", "local"]
    interval: 10s
    timeout: 5s
    retries: 5

volumes:
  minio_data:
```

### Start MinIO

```bash
docker-compose up -d minio
```

### Create Bucket

1. Open MinIO console: http://localhost:9001
2. Login with `minioadmin` / `minioadmin`
3. Create bucket named `logistic-storage`
4. Set bucket policy to public (for development)

### Environment Variables for MinIO

```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=logistic-storage
S3_FORCE_PATH_STYLE=true
```

## Security Considerations

### Production

1. **Use IAM Roles** - Avoid hardcoding credentials in production
2. **Bucket Policies** - Set restrictive bucket policies
3. **CORS Configuration** - Configure CORS for your domain only
4. **Encryption** - Enable S3 bucket encryption at rest
5. **Short Expiry Times** - Use short expiry times for presigned URLs
6. **Content Type Validation** - Always validate content types

### CORS Configuration

For AWS S3, configure CORS:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

## Testing

### Test Presigned URL Generation

```bash
# Start MinIO
docker-compose up -d minio

# Set environment variables
export S3_ENDPOINT=http://localhost:9000
export S3_ACCESS_KEY=minioadmin
export S3_SECRET_KEY=minioadmin
export S3_BUCKET=logistic-storage
export S3_FORCE_PATH_STYLE=true

# Start backend
pnpm --filter @logistic/backend start:dev

# Test presign endpoint
curl -X POST http://localhost:3000/api/v1/storage/presign \
  -H "Content-Type: application/json" \
  -d '{
    "path": "shipments/123/docs/pod/test.pdf",
    "contentType": "application/pdf",
    "expiresIn": 900
  }'
```

### Upload Test File

```bash
# Get presigned URL
PRESIGNED_URL=$(curl -s -X POST http://localhost:3000/api/v1/storage/presign \
  -H "Content-Type: application/json" \
  -d '{"path":"test.pdf","contentType":"application/pdf"}' \
  | jq -r '.putUrl')

# Upload a file
curl -X PUT "$PRESIGNED_URL" \
  -H "Content-Type: application/pdf" \
  --data-binary @test.pdf
```

## Troubleshooting

### Common Issues

1. **"SignatureDoesNotMatch" error**
   - Check that `S3_FORCE_PATH_STYLE=true` for MinIO
   - Verify access key and secret key are correct
   - Ensure endpoint URL is correct

2. **"NoSuchBucket" error**
   - Create the bucket in MinIO console or AWS S3
   - Verify bucket name matches `S3_BUCKET` config

3. **CORS errors in browser**
   - Configure CORS policy on the bucket
   - Check `AllowedOrigins` includes your domain

4. **Connection timeout**
   - Verify S3_ENDPOINT is accessible
   - Check firewall/network settings

## Next Steps

1. Implement file upload UI in frontend
2. Add file size limits and validation
3. Implement file deletion endpoints
4. Add virus scanning integration
5. Set up CloudFront CDN (AWS) for faster downloads
6. Implement file metadata storage in database
7. Add audit logging for file operations
8. Set up automated backup policies

## API Documentation

Full API documentation is available via Swagger UI when the application is running:

```
http://localhost:3000/api
```

Navigate to the "storage" tag to see all available endpoints.
