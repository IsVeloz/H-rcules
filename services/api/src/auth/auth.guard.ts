import { type CanActivate, type ExecutionContext, ForbiddenException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from './auth.types';
import { type AuthenticatedRequest, IS_PUBLIC, REQUIRED_ROLES } from './decorators';
import { InvalidTokenError, TOKEN_VERIFIER, type TokenVerifier } from './token-verifier';

/** Guardia global: todas las rutas exigen token salvo las marcadas con @Public(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(TOKEN_VERIFIER) private readonly verifier: TokenVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, targets)) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const header = request.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedException({ code: 'AUTH_REQUIRED', message: 'Falta el token de acceso' });
    }
    try {
      request.user = await this.verifier.verify(header.slice('Bearer '.length).trim());
    } catch (error) {
      if (error instanceof InvalidTokenError) {
        throw new UnauthorizedException({ code: 'AUTH_INVALID', message: 'Token de acceso inválido o vencido' });
      }
      throw error;
    }
    const required = this.reflector.getAllAndOverride<Role[] | undefined>(REQUIRED_ROLES, targets);
    if (required?.length && !required.some((role) => request.user?.roles.includes(role))) {
      throw new ForbiddenException({ code: 'ROLE_REQUIRED', message: 'No tienes el rol necesario para esta acción' });
    }
    return true;
  }
}
