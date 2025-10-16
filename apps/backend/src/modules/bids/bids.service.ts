import { Injectable } from '@nestjs/common';

@Injectable()
export class BidsService {
  ping() { return { module: 'bids', message: 'Bids module is operational' }; }
}
