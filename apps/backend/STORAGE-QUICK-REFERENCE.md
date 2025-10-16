# Object Storage Quick Reference

## 🚀 Quick Start

### Start MinIO (Local Development)
```bash
docker-compose up -d minio
```

### MinIO Console
- URL: http://localhost:9001
- Username: `minioadmin`
- Password: `minioadmin`
- **Action**: Create bucket named `logistic-storage`

### Environment Variables
```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=logistic-storage
S3_FORCE_PATH_STYLE=true
```

---

## 📮 API Endpoints

### Generate Upload URL
```bash
POST /api/v1/storage/presign
{
  "path": "shipments/123/docs/pod/document.pdf",
  "contentType": "application/pdf",
  "expiresIn": 900
}
```

### Generate Download URL
```bash
POST /api/v1/storage/presign-get
{
  "key": "shipments/123/docs/pod/document.pdf",
  "expiresIn": 3600
}
```

### Generate Standardized Key
```bash
POST /api/v1/storage/generate-key
{
  "shipmentId": "123",
  "docType": "pod",
  "filename": "proof.pdf"
}
```

### Parse Key Info
```bash
GET /api/v1/storage/key-info/shipments/123/docs/pod/document.pdf
```

---

## 📂 Folder Convention

```
shipments/{shipmentId}/docs/{docType}/{uuid}.ext
```

### Document Types
- `pod` - Proof of Delivery
- `cmr` - CMR Consignment Note
- `invoice` - Invoices
- `customs` - Customs docs
- `packing-list` - Packing lists
- `other` - Other documents

---

## 💻 Code Usage

### Generate Upload URL
```typescript
import { StorageService } from './infra/storage';

// Generate key
const key = storageService.generateShipmentDocKey(
  '123',        // shipmentId
  'pod',        // docType
  'file.pdf'    // filename
);

// Get presigned PUT URL
const result = await storageService.getPresignedPutUrl(
  key,
  'application/pdf',
  900  // expires in 15 minutes
);

// result.url - Use this to upload
// result.key - Save this in database
```

### Generate Download URL
```typescript
// Get presigned GET URL
const result = await storageService.getPresignedGetUrl(
  'shipments/123/docs/pod/document.pdf',
  3600  // expires in 1 hour
);

// result.url - Send to client for download
```

### Client-Side Upload
```typescript
// 1. Get upload URL from backend
const response = await fetch('/api/v1/storage/presign', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    path: key,
    contentType: 'application/pdf',
    expiresIn: 900
  })
});

const { putUrl, key } = await response.json();

// 2. Upload directly to S3
await fetch(putUrl, {
  method: 'PUT',
  body: fileData,
  headers: { 'Content-Type': 'application/pdf' }
});

// 3. Save key to your database
await saveDocumentKey(shipmentId, key);
```

---

## ✅ Allowed File Types

- **Documents**: PDF, DOC, DOCX, XLS, XLSX
- **Images**: JPEG, JPG, PNG, WebP

---

## 🧪 Testing

### Test Storage Service
```bash
cd apps/backend
export S3_ENDPOINT=http://localhost:9000
export S3_ACCESS_KEY=minioadmin
export S3_SECRET_KEY=minioadmin
export S3_FORCE_PATH_STYLE=true
npx ts-node -r tsconfig-paths/register src/test-storage.ts
```

### Test Upload via cURL
```bash
# 1. Get presigned URL
PRESIGNED_URL=$(curl -s -X POST http://localhost:3000/api/v1/storage/presign \
  -H "Content-Type: application/json" \
  -d '{"path":"test.pdf","contentType":"application/pdf"}' \
  | jq -r '.putUrl')

# 2. Upload file
curl -X PUT "$PRESIGNED_URL" \
  -H "Content-Type: application/pdf" \
  --data-binary @test.pdf
```

---

## ⚙️ Configuration

### AWS S3 (Production)
```env
S3_REGION=us-east-1
S3_ACCESS_KEY=your-aws-key
S3_SECRET_KEY=your-aws-secret
S3_BUCKET=your-bucket-name
# S3_ENDPOINT - Leave empty for AWS
# S3_FORCE_PATH_STYLE - Leave false or empty
```

### MinIO (Development)
```env
S3_ENDPOINT=http://localhost:9000
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=logistic-storage
S3_FORCE_PATH_STYLE=true
```

---

## 🔧 Common Commands

```bash
# Build
pnpm --filter @logistic/backend build

# Start dev server
pnpm --filter @logistic/backend start:dev

# Type check
pnpm --filter @logistic/backend type-check

# Start MinIO
docker-compose up -d minio

# View MinIO logs
docker logs logistic-minio

# Stop MinIO
docker-compose stop minio

# Remove MinIO data
docker-compose down -v
```

---

## 📚 Documentation

- Full guide: `apps/backend/STORAGE.md`
- Implementation summary: `apps/backend/STORAGE-IMPLEMENTATION-SUMMARY.md`
- Swagger API: http://localhost:3000/api (when app is running)

---

## 🔒 Security Notes

### Development
- MinIO credentials: `minioadmin/minioadmin` (default)
- Public bucket policy for easy testing
- Short expiry times (15 min upload, 1 hour download)

### Production
- Use IAM roles (AWS) - no hardcoded keys
- Private buckets with restrictive policies
- Enable bucket encryption at rest
- Configure CORS for your domain only
- Monitor presigned URL usage
- Set up CloudFront CDN

---

## 🐛 Troubleshooting

### "NoSuchBucket" Error
→ Create bucket in MinIO console: http://localhost:9001

### "SignatureDoesNotMatch" Error
→ Set `S3_FORCE_PATH_STYLE=true` for MinIO

### CORS Error in Browser
→ Configure bucket CORS policy in MinIO console

### Connection Timeout
→ Check MinIO is running: `docker ps | grep minio`
→ Check S3_ENDPOINT matches MinIO URL

---

## 📊 Example Response

### Presign PUT URL Response
```json
{
  "putUrl": "http://localhost:9000/logistic-storage/shipments/123/docs/pod/1696176000-abc.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=...",
  "key": "shipments/123/docs/pod/1696176000-abc.pdf",
  "expiresIn": 900
}
```

### Presign GET URL Response
```json
{
  "getUrl": "http://localhost:9000/logistic-storage/shipments/123/docs/pod/1696176000-abc.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=...",
  "key": "shipments/123/docs/pod/1696176000-abc.pdf",
  "expiresIn": 3600
}
```
