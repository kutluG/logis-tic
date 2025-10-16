import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserStatus } from '../../../database/entities';

/**
 * Response DTO for authentication (login/refresh)
 */
export class AuthResponseDto {
  @ApiProperty({
    description: 'JWT access token (short-lived)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token!: string;

  @ApiProperty({
    description: 'JWT refresh token (long-lived, rotating)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refresh_token!: string;
}

/**
 * Response DTO for current user profile
 */
export class UserProfileDto {
  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({
    description: 'User email',
    example: 'user@example.com',
  })
  email!: string;

  @ApiProperty({
    description: 'User role',
    enum: UserRole,
  })
  role!: UserRole;

  @ApiProperty({
    description: 'User status',
    enum: UserStatus,
  })
  status!: UserStatus;

  @ApiProperty({
    description: 'Last login timestamp',
    example: '2024-01-15T10:30:00Z',
    nullable: true,
  })
  last_login_at!: Date | null;
}
