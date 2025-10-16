import { Injectable } from '@nestjs/common';

@Injectable()
export class AdminService { ping() { return { module: 'admin', message: 'Admin module is operational' }; }}
