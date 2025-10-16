import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { type ReportingService } from './reporting.service';

@ApiTags('reporting')
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}
  @Get('ping')
  @ApiOperation({ summary: 'Ping reporting module' })
  ping() { return this.reportingService.ping(); }
}
