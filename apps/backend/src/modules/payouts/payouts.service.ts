import { Injectable } from '@nestjs/common';

@Injectable()
export class PayoutsService { ping() { return { module: 'payouts', message: 'Payouts module is operational' }; }}
