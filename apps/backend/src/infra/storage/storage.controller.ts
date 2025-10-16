import { 
  Controller, 
  Post, 
  Body, 
  HttpCode, 
  HttpStatus,
  BadRequestException,
  Get,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { StorageService } from './storage.service';

/**
 * DTO for presign PUT URL request
 */
class PresignPutUrlDto {
  @IsString()
  @IsNotEmpty()
  path!: string;

  @IsString()
  @IsNotEmpty()
  contentType!: string;

  @IsOptional()
  @IsNumber()
  @Min(60)
  @Max(86400) // Max 24 hours
  expiresIn?: number;
}

/**
 * DTO for presign GET URL request
 */
class PresignGetUrlDto {
  @IsString()
  @IsNotEmpty()
  key!: string;

  @IsOptional()
  @IsNumber()
  @Min(60)
  @Max(86400)
  expiresIn?: number;
}

/**
 * DTO for generating shipment document key
 */
class GenerateKeyDto {
  @IsString()
  @IsNotEmpty()
  shipmentId!: string;

  @IsString()
  @IsNotEmpty()
  docType!: string;

  @IsString()
  @IsNotEmpty()
  filename!: string;
}

/**
 * Storage controller for presigned URL operations
 */
@ApiTags('storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  /**
   * Generate a presigned PUT URL for uploading a file
   * 
   * @example
   * POST /api/v1/storage/presign
   * {
   *   "path": "shipments/123/docs/pod/abc-def.pdf",
   *   "contentType": "application/pdf",
   *   "expiresIn": 900
   * }
   */
  @Post('presign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Generate presigned PUT URL for file upload',
    description: 'Returns a presigned URL that can be used to upload a file directly to S3',
  })
  @ApiBody({ type: PresignPutUrlDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Presigned URL generated successfully',
    schema: {
      example: {
        putUrl: 'https://s3.amazonaws.com/bucket/path?signature...',
        key: 'shipments/123/docs/pod/abc-def.pdf',
        expiresIn: 900,
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  async presignPutUrl(@Body() dto: PresignPutUrlDto) {
    // Validate content type
    if (!this.storageService.isAllowedContentType(dto.contentType)) {
      throw new BadRequestException(
        `Content type '${dto.contentType}' is not allowed`,
      );
    }

    const result = await this.storageService.getPresignedPutUrl(
      dto.path,
      dto.contentType,
      dto.expiresIn || 3600,
    );

    return {
      putUrl: result.url,
      key: result.key,
      expiresIn: result.expiresIn,
    };
  }

  /**
   * Generate a presigned GET URL for downloading/viewing a file
   */
  @Post('presign-get')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Generate presigned GET URL for file download',
    description: 'Returns a presigned URL that can be used to download/view a file from S3',
  })
  @ApiBody({ type: PresignGetUrlDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Presigned URL generated successfully',
    schema: {
      example: {
        getUrl: 'https://s3.amazonaws.com/bucket/path?signature...',
        key: 'shipments/123/docs/pod/abc-def.pdf',
        expiresIn: 3600,
      },
    },
  })
  async presignGetUrl(@Body() dto: PresignGetUrlDto) {
    const result = await this.storageService.getPresignedGetUrl(
      dto.key,
      dto.expiresIn || 3600,
    );

    return {
      getUrl: result.url,
      key: result.key,
      expiresIn: result.expiresIn,
    };
  }

  /**
   * Generate a standardized object key for shipment documents
   */
  @Post('generate-key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Generate standardized object key for shipment documents',
    description: 'Follows the folder convention: shipments/{id}/docs/{type}/{uuid}.ext',
  })
  @ApiBody({ type: GenerateKeyDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Key generated successfully',
    schema: {
      example: {
        key: 'shipments/123/docs/pod/1696176000000-abc123def.pdf',
      },
    },
  })
  async generateKey(@Body() dto: GenerateKeyDto) {
    const key = this.storageService.generateShipmentDocKey(
      dto.shipmentId,
      dto.docType,
      dto.filename,
    );

    return { key };
  }

  /**
   * Get information about an object key
   */
  @Get('key-info/:key(*)')
  @ApiOperation({ 
    summary: 'Parse and get information about an object key',
    description: 'Extracts shipment ID, document type, and filename from a standardized key',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Key parsed successfully',
    schema: {
      example: {
        shipmentId: '123',
        docType: 'pod',
        filename: '1696176000000-abc123def.pdf',
        key: 'shipments/123/docs/pod/1696176000000-abc123def.pdf',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Not a valid shipment document key' })
  async getKeyInfo(@Param('key') key: string) {
    const info = this.storageService.parseShipmentDocKey(key);
    
    if (!info) {
      throw new BadRequestException('Not a valid shipment document key');
    }

    return {
      ...info,
      key,
    };
  }
}
