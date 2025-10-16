import { Injectable } from '@nestjs/common';

@Injectable()
export class CompaniesService {
  ping() { return { module: 'companies', message: 'Companies module is operational' }; }
}
