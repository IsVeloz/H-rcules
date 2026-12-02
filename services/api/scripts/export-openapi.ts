import 'reflect-metadata';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { TOKEN_VERIFIER } from '../src/auth';
import { ENV, loadEnv } from '../src/config/env';
import { DB } from '../src/database/database.module';
import { buildOpenApi } from '../src/setup-app';

/** Genera packages/api-contract/openapi.json sin base de datos ni Keycloak: el contrato que consumen la app y el portal. */
async function main(): Promise<void> {
  const env = loadEnv({
    DATABASE_URL: 'postgres://contrato:contrato@localhost:5432/contrato',
    OIDC_ISSUER: 'https://auth.invalid/realms/hercules',
    OIDC_JWKS_URL: 'https://auth.invalid/certs',
    OIDC_AUDIENCE: 'hercules-api',
  });
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(ENV)
    .useValue(env)
    .overrideProvider(DB)
    .useValue({ destroy: (): Promise<void> => Promise.resolve() })
    .overrideProvider(TOKEN_VERIFIER)
    .useValue({ verify: (): never => { throw new Error('no disponible'); } })
    .compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  const out = join(__dirname, '..', '..', '..', 'packages', 'api-contract');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'openapi.json'), `${JSON.stringify(buildOpenApi(app), null, 2)}\n`);
  await app.close();
  process.stdout.write(`Contrato escrito en ${join(out, 'openapi.json')}\n`);
}

void main();
