import 'reflect-metadata';
import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { randomBytes } from 'node:crypto';
import { Kysely, PostgresDialect, type PostgresDialectConfig } from 'kysely';
import { Pool as PgPool } from 'pg';
import { newDb } from 'pg-mem';
import { AppModule } from '../../src/app.module';
import { AuditService } from '../../src/audit';
import { JoseTokenVerifier, TOKEN_VERIFIER, type Role } from '../../src/auth';
import { CLOCK } from '../../src/common/clock';
import { ENV, loadEnv } from '../../src/config/env';
import { DB } from '../../src/database/database.module';
import type { Database } from '../../src/database/database.types';
import { migrate } from '../../src/database/migrate';
import { setupApp } from '../../src/setup-app';

export const ISSUER = 'https://auth.test/realms/hercules';
export const AUDIENCE = 'hercules-api';

export interface TestContext {
  app: INestApplication;
  db: Kysely<Database>;
  /** `true` si corre contra PostgreSQL real (`TEST_DATABASE_URL`), con triggers de solo agregar activos. */
  realPostgres: boolean;
  token(userId: string, roles: Role[], overrides?: { audience?: string; expiresIn?: string }): Promise<string>;
  /** Avanza el reloj controlado de la aplicación. */
  advance(ms: number): void;
  close(): Promise<void>;
}

interface TestDatabase {
  db: Kysely<Database>;
  drop(): Promise<void>;
}

/** Base aislada por prueba: PostgreSQL real si hay `TEST_DATABASE_URL`, si no pg-mem en memoria. */
async function createDatabase(): Promise<TestDatabase> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    // pg-mem expone un `Pool` compatible con `pg` pero sin tipos; se declara la forma que usa Kysely.
    const { Pool } = newDb().adapters.createPg() as { Pool: new () => PostgresDialectConfig['pool'] };
    const db = new Kysely<Database>({ dialect: new PostgresDialect({ pool: new Pool() }) });
    await migrate(db, { skipPostgresOnly: true });
    return { db, drop: () => Promise.resolve() };
  }
  const name = `hercules_test_${randomBytes(6).toString('hex')}`;
  const admin = new PgPool({ connectionString: url, max: 1 });
  await admin.query(`CREATE DATABASE ${name}`);
  const target = new URL(url);
  target.pathname = `/${name}`;
  const appPool = new PgPool({ connectionString: target.toString(), max: 5 });
  let dropping = false;
  // `pool.end()` resuelve antes de que el servidor cierre el proceso de la conexión; el DROP ... FORCE
  // puede terminarla entonces (57P01). Solo ese caso se ignora; cualquier otro error hace fallar la prueba.
  appPool.on('error', (error: Error & { code?: string }) => {
    if (!(dropping && error.code === '57P01')) {
      throw error;
    }
  });
  const db = new Kysely<Database>({ dialect: new PostgresDialect({ pool: appPool }) });
  await migrate(db);
  return {
    db,
    drop: async () => {
      dropping = true;
      await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
      await admin.end();
    },
  };
}

export async function createTestApp(): Promise<TestContext> {
  const { db, drop } = await createDatabase();

  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(publicKey)), kid: 'test', alg: 'RS256' };
  const verifier = new JoseTokenVerifier(createLocalJWKSet({ keys: [jwk] }), ISSUER, AUDIENCE);

  let now = new Date('2026-12-02T12:00:00.000Z').getTime();
  const env = loadEnv({
    NODE_ENV: 'test',
    DATABASE_URL: 'postgres://test:test@localhost:5432/test',
    OIDC_ISSUER: ISSUER,
    OIDC_JWKS_URL: 'https://auth.test/certs',
    OIDC_AUDIENCE: AUDIENCE,
    CONSENT_CACHE_TTL_MS: '60000',
  });

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(ENV)
    .useValue(env)
    .overrideProvider(DB)
    .useValue(db)
    .overrideProvider(TOKEN_VERIFIER)
    .useValue(verifier)
    .overrideProvider(CLOCK)
    .useValue(() => new Date(now))
    .compile();

  const app = moduleRef.createNestApplication({ logger: false });
  setupApp(app);
  await app.init();

  return {
    app,
    db,
    realPostgres: Boolean(process.env.TEST_DATABASE_URL),
    advance: (ms) => {
      now += ms;
    },
    token: (userId, roles, overrides = {}) =>
      new SignJWT({ realm_access: { roles } })
        .setProtectedHeader({ alg: 'RS256', kid: 'test' })
        .setSubject(userId)
        .setIssuer(ISSUER)
        .setAudience(overrides.audience ?? AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(overrides.expiresIn ?? '5m')
        .sign(privateKey),
    close: async () => {
      await app.close();
      await drop();
    },
  };
}

/** Espera, sin tiempos fijos, a que los eventos se despachen y la auditoría termine de escribir. */
export async function flushEvents(ctx: TestContext): Promise<void> {
  await new Promise((resolve) => setImmediate(resolve));
  await ctx.app.get(AuditService).drain();
}
