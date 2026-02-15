import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key used by the RolesGuard to identify routes
 * that should bypass authentication and authorization checks.
 */
export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Custom decorator to mark an endpoint as publicly accessible.
 * When applied, the global RolesGuard will skip role validation for that route.
 * * @example
 * @Public()
 * @Post('login')
 * login() { ... }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
