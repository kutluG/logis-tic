import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

import { type PayoutsService } from './payouts.service';

@ApiTags('payouts')
@Controller('payouts')
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}
  @Get('ping')
  @ApiOperation({ summary: 'Ping payouts module' })
  ping() { return this.payoutsService.ping(); }
}
