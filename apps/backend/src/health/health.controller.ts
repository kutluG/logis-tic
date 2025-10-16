import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectConnection } from '@nestjs/typeorm';
import type { Connection } from 'typeorm';
import { RedisService } from '../infra/redis/redis.service';

interface HealthResponse {
  status: string;
  version: string;
  uptime: number;
  timestamp: string;
  database?: {
    connected: boolean;
    type?: string;
  };
  redis?: {
    connected: boolean;
  };
}

/**
 * Health check controller
 */
@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly startTime = Date.now();
  private readonly version = process.env.npm_package_version || '0.1.0';

  constructor(
    @InjectConnection() private readonly connection: Connection,
    private readonly redisService: RedisService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  async check(): Promise<HealthResponse> {
    let dbConnected = false;
    let dbType: string | undefined;

    try {
      dbConnected = this.connection.isInitialized;
      dbType = this.connection.options.type;
    } catch {
      // Connection not available
    }

    // Check Redis connectivity
    let redisConnected = false;
    try {
      redisConnected = await this.redisService.ping();
    } catch {
      // Redis not available
    }

    const overallStatus = dbConnected && redisConnected ? 'ok' : 'degraded';

    return {
      status: overallStatus,
      version: this.version,
      uptime: Math.floor((Date.now() - this.startTime) / 1000),
      timestamp: new Date().toISOString(),
      database: {
        connected: dbConnected,
        type: dbType,
      },
      redis: {
        connected: redisConnected,
      },
    };
  }
}
