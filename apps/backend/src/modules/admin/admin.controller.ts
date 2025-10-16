import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Roles } from '../auth/decorators';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserRole } from '../../database/entities';
import { type AdminService } from './admin.service';

@ApiTags('admin')
@Controller('admin')
@UseGuards(RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}
  
  @Get('ping')
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Admin-only endpoint (RBAC example)' })
  ping() {
    return {
      ...this.adminService.ping(),
      message: 'Admin access granted',
      timestamp: new Date().toISOString(),
    };
  }
}
