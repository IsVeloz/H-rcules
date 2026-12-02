import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ENV, type Env } from '../config/env';
import { AuthGuard } from './auth.guard';
import { JoseTokenVerifier, TOKEN_VERIFIER } from './token-verifier';

@Global()
@Module({
  providers: [
    {
      provide: TOKEN_VERIFIER,
      inject: [ENV],
      useFactory: (env: Env): JoseTokenVerifier => JoseTokenVerifier.fromJwksUrl(env.OIDC_JWKS_URL, env.OIDC_ISSUER, env.OIDC_AUDIENCE),
    },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  exports: [TOKEN_VERIFIER],
})
export class AuthModule {}
