import { Injectable } from '@nestjs/common';

@Injectable()
export class ReportingService { ping() { return { module: 'reporting', message: 'Reporting module is operational' }; }}
