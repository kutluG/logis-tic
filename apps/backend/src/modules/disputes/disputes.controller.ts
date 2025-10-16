import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { type DisputesService } from './disputes.service';

@ApiTags('disputes')
@Controller('disputes')
export class DisputesController {
  constructor(private readonly disputesService: DisputesService) {}
  @Get('ping')
  @ApiOperation({ summary: 'Ping disputes module' })
  ping() { return this.disputesService.ping(); }
}
