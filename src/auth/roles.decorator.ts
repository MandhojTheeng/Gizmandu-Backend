/* eslint-disable prettier/prettier */
import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

/**
 * Key used to store and retrieve role metadata from execution context.
 */
export const ROLES_KEY = 'roles';

/**
 * Decorator to restrict access to routes based on user roles.
 * * @param roles - A list of Role enums (e.g., Role.ADMIN) allowed to access the resource.
 * @example @Roles(Role.ADMIN)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);