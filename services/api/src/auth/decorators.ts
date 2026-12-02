import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUser, Role } from './auth.types';

export const IS_PUBLIC = 'hercules:isPublic';
export const REQUIRED_ROLES = 'hercules:roles';

/** Ruta sin autenticación (por ejemplo, el chequeo de salud). */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC, true);

/** Exige al menos uno de los roles indicados. */
export const Roles = (...roles: Role[]): MethodDecorator & ClassDecorator => SetMetadata(REQUIRED_ROLES, roles);

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

/** Inyecta la persona autenticada en el controlador. */
export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): AuthUser => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
  if (!request.user) {
    throw new Error('CurrentUser usado en una ruta pública');
  }
  return request.user;
});
