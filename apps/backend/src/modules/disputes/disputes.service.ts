import { Injectable } from '@nestjs/common';

@Injectable()
export class DisputesService { ping() { return { module: 'disputes', message: 'Disputes module is operational' }; }}
