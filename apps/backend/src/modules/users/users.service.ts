import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  ping(): { module: string; message: string } {
    return { module: 'users', message: 'Users module is operational' };
  }
}
