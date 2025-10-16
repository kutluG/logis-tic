import { Injectable } from '@nestjs/common';

@Injectable()
export class TrackingService { ping() { return { module: 'tracking', message: 'Tracking module is operational' }; }}
