import { createRemoteJWKSet, jwtVerify, type JWTPayload, type JWTVerifyGetKey } from 'jose';
import { isRole, type AuthUser } from './auth.types';

export const TOKEN_VERIFIER = Symbol('TOKEN_VERIFIER');

export interface TokenVerifier {
  verify(token: string): Promise<AuthUser>;
}

export class InvalidTokenError extends Error {}

interface KeycloakPayload extends JWTPayload {
  realm_access?: { roles?: unknown };
}

/** Verifica firma, emisor, audiencia y vigencia de un token de Keycloak. */
export class JoseTokenVerifier implements TokenVerifier {
  constructor(
    private readonly keys: JWTVerifyGetKey,
    private readonly issuer: string,
    private readonly audience: string,
  ) {}

  static fromJwksUrl(jwksUrl: string, issuer: string, audience: string): JoseTokenVerifier {
    return new JoseTokenVerifier(createRemoteJWKSet(new URL(jwksUrl)), issuer, audience);
  }

  async verify(token: string): Promise<AuthUser> {
    let payload: KeycloakPayload;
    try {
      ({ payload } = await jwtVerify<KeycloakPayload>(token, this.keys, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ['RS256', 'ES256'],
        clockTolerance: 5,
      }));
    } catch (error) {
      throw new InvalidTokenError(error instanceof Error ? error.message : 'token inválido');
    }
    if (!payload.sub) {
      throw new InvalidTokenError('el token no tiene sujeto');
    }
    const rawRoles = Array.isArray(payload.realm_access?.roles) ? payload.realm_access.roles : [];
    return { userId: payload.sub, roles: rawRoles.filter(isRole) };
  }
}
