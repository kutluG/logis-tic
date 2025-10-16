import { Injectable } from '@nestjs/common';

@Injectable()
export class ContractsService { ping() { return { module: 'contracts', message: 'Contracts module is operational' }; }}
