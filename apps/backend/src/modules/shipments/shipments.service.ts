import { Injectable } from '@nestjs/common';

@Injectable()
export class ShipmentsService {
  ping() { return { module: 'shipments', message: 'Shipments module is operational' }; }
}
