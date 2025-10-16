import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentsService { ping() { return { module: 'payments', message: 'Payments module is operational' }; }}
