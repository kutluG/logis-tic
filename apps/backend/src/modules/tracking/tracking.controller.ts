import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { type TrackingService } from './tracking.service';

@ApiTags('tracking')
@Controller('tracking')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}
  @Get('ping')
  @ApiOperation({ summary: 'Ping tracking module' })
  ping() { return this.trackingService.ping(); }
}
