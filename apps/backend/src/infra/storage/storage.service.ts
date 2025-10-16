import { Injectable, Logger } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppConfigService } from '../../common/config';

/**
 * Presigned URL response
 */
export interface PresignedUrlResult {
  url: string;
  expiresIn: number;
  key: string;
}

/**
 * Storage service providing S3-compatible object storage with presigned URLs
 * 
 * Folder convention: shipments/{id}/docs/{type}/{uuid}.ext
 * - shipments/{shipmentId}/docs/pod/{uuid}.pdf
 * - shipments/{shipmentId}/docs/cmr/{uuid}.pdf
 * - shipments/{shipmentId}/docs/invoice/{uuid}.pdf
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;

  constructor(private readonly config: AppConfigService) {
    const s3Config: any = {
      region: this.config.s3Region,
      forcePathStyle: this.config.s3ForcePathStyle,
    };

    // Add credentials if provided
    if (this.config.s3AccessKey && this.config.s3SecretKey) {
      s3Config.credentials = {
        accessKeyId: this.config.s3AccessKey,
        secretAccessKey: this.config.s3SecretKey,
      };
    }

    // Add custom endpoint if provided (for MinIO, LocalStack, etc.)
    if (this.config.s3Endpoint) {
      s3Config.endpoint = this.config.s3Endpoint;
    }

    this.s3Client = new S3Client(s3Config);
    this.bucket = this.config.s3Bucket;

    this.logger.log(
      `S3 client initialized: bucket=${this.bucket}, region=${this.config.s3Region}, ` +
      `endpoint=${this.config.s3Endpoint || 'AWS S3'}, forcePathStyle=${this.config.s3ForcePathStyle}`,
    );
  }

  /**
   * Generate a presigned URL for uploading an object
   * 
   * @param key - Object key (path) in the bucket
   * @param contentType - MIME type of the file to upload
   * @param expiresIn - URL expiration time in seconds (default: 3600 = 1 hour)
   * @returns Presigned PUT URL that can be used to upload directly to S3
   * 
   * @example
   * ```typescript
   * const { url, key } = await storageService.getPresignedPutUrl(
   *   'shipments/123/docs/pod/abc-def.pdf',
   *   'application/pdf',
   *   900 // 15 minutes
   * );
   * 
   * // Client can now PUT to this URL with the file
   * await fetch(url, {
   *   method: 'PUT',
   *   body: fileData,
   *   headers: { 'Content-Type': 'application/pdf' }
   * });
   * ```
   */
  async getPresignedPutUrl(
    key: string,
    contentType: string,
    expiresIn: number = 3600,
  ): Promise<PresignedUrlResult> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });

      this.logger.debug(
        `Generated presigned PUT URL: key=${key}, contentType=${contentType}, expiresIn=${expiresIn}s`,
      );

      return {
        url,
        expiresIn,
        key,
      };
    } catch (error) {
      this.logger.error(`Failed to generate presigned PUT URL for key=${key}:`, error);
      throw error;
    }
  }

  /**
   * Generate a presigned URL for downloading/viewing an object
   * 
   * @param key - Object key (path) in the bucket
   * @param expiresIn - URL expiration time in seconds (default: 3600 = 1 hour)
   * @returns Presigned GET URL that can be used to download/view the file
   * 
   * @example
   * ```typescript
   * const { url } = await storageService.getPresignedGetUrl(
   *   'shipments/123/docs/pod/abc-def.pdf',
   *   3600 // 1 hour
   * );
   * 
   * // Client can now GET from this URL
   * window.open(url); // or fetch(url)
   * ```
   */
  async getPresignedGetUrl(
    key: string,
    expiresIn: number = 3600,
  ): Promise<PresignedUrlResult> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });

      this.logger.debug(
        `Generated presigned GET URL: key=${key}, expiresIn=${expiresIn}s`,
      );

      return {
        url,
        expiresIn,
        key,
      };
    } catch (error) {
      this.logger.error(`Failed to generate presigned GET URL for key=${key}:`, error);
      throw error;
    }
  }

  /**
   * Generate a standardized object key for shipment documents
   * 
   * @param shipmentId - Shipment ID
   * @param docType - Document type (pod, cmr, invoice, etc.)
   * @param filename - Original filename with extension
   * @returns Standardized object key following the folder convention
   * 
   * @example
   * ```typescript
   * const key = storageService.generateShipmentDocKey(
   *   '123',
   *   'pod',
   *   'proof-of-delivery.pdf'
   * );
   * // Returns: 'shipments/123/docs/pod/abc123-def456.pdf'
   * ```
   */
  generateShipmentDocKey(
    shipmentId: string,
    docType: string,
    filename: string,
  ): string {
    // Extract file extension
    const ext = filename.includes('.') 
      ? filename.substring(filename.lastIndexOf('.'))
      : '';
    
    // Generate UUID-like identifier
    const uuid = this.generateUuid();
    
    return `shipments/${shipmentId}/docs/${docType}/${uuid}${ext}`;
  }

  /**
   * Parse a standardized shipment document key
   * 
   * @param key - Object key to parse
   * @returns Parsed components or null if not a valid shipment doc key
   */
  parseShipmentDocKey(key: string): {
    shipmentId: string;
    docType: string;
    filename: string;
  } | null {
    const match = key.match(/^shipments\/([^/]+)\/docs\/([^/]+)\/(.+)$/);
    if (!match) return null;

    return {
      shipmentId: match[1]!,
      docType: match[2]!,
      filename: match[3]!,
    };
  }

  /**
   * Validate content type for document uploads
   * 
   * @param contentType - MIME type to validate
   * @returns true if content type is allowed
   */
  isAllowedContentType(contentType: string): boolean {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    return allowedTypes.includes(contentType.toLowerCase());
  }

  /**
   * Get the S3 client instance (for advanced operations)
   */
  getClient(): S3Client {
    return this.s3Client;
  }

  /**
   * Get the configured bucket name
   */
  getBucket(): string {
    return this.bucket;
  }

  /**
   * Generate a simple UUID-like string
   */
  private generateUuid(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }
}
