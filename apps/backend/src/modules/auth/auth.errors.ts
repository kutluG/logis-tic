/**
 * Authentication error codes
 */
export enum AuthErrorCode {
  INVALID_CREDENTIALS = 'AUTH_INVALID_CREDENTIALS',
  TOKEN_EXPIRED = 'AUTH_TOKEN_EXPIRED',
  TOKEN_REUSED = 'AUTH_TOKEN_REUSED',
  REFRESH_REVOKED = 'AUTH_REFRESH_REVOKED',
  RATE_LIMITED = 'AUTH_RATE_LIMITED',
  USER_BLOCKED = 'AUTH_USER_BLOCKED',
  EMAIL_ALREADY_EXISTS = 'AUTH_EMAIL_ALREADY_EXISTS',
  INVALID_TOKEN = 'AUTH_INVALID_TOKEN',
  USER_NOT_FOUND = 'AUTH_USER_NOT_FOUND',
}

/**
 * Standardized error response structure
 */
export interface AuthErrorResponse {
  error: {
    code: AuthErrorCode;
    message: string;
    details?: any;
  };
}
