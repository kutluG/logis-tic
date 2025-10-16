import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { type BidsService } from './bids.service';

@ApiTags('bids')
@Controller('bids')
export class BidsController {
  constructor(private readonly bidsService: BidsService) {}
  @Get('ping')
  @ApiOperation({ summary: 'Ping bids module' })
  ping() { return this.bidsService.ping(); }
}
