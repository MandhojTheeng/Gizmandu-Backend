/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { ROLES_KEY } from './roles.decorator';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Check if the route is marked with @Public()
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // 2. Extract the request and the user
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    /**
     * THE FIX:
     * When using a Global APP_GUARD, if 'user' is missing, it's because
     * the JwtStrategy hasn't been invoked yet.
     * In a production global setup, we rely on the AuthGuard to run first.
     */
    if (!user) {
      // If we reach here and there's no user, it means the token was
      // missing or the AuthGuard hasn't been triggered globally.
      throw new UnauthorizedException(
        'Missing or invalid authentication token',
      );
    }

    // 3. Extract required roles from metadata
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 4. If no specific roles are defined (@Roles not used), allow any authenticated user
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 5. Check if the user's role matches
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (!hasRole) {
      throw new ForbiddenException(
        `Access denied: Required role(s): [${requiredRoles.join(', ')}]`,
      );
    }

    return true;
  }
}
