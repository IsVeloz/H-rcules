import { loadEnv } from './env';

const base = {
  DATABASE_URL: 'postgres://u:p@localhost:5432/db',
  OIDC_ISSUER: 'https://auth.example/realms/hercules',
  OIDC_JWKS_URL: 'https://auth.example/certs',
  OIDC_AUDIENCE: 'hercules-api',
};

describe('loadEnv', () => {
  it('aplica valores por defecto seguros', () => {
    const env = loadEnv(base);
    expect(env.PORT).toBe(3000);
    expect(env.RUN_MIGRATIONS).toBe(false);
    expect(env.CONSENT_CACHE_TTL_MS).toBe(60_000);
  });

  it('falla al arrancar si falta una variable obligatoria', () => {
    expect(() => loadEnv({ ...base, OIDC_AUDIENCE: '' })).toThrow(/OIDC_AUDIENCE/);
    expect(() => loadEnv({ ...base, DATABASE_URL: 'no-es-url' })).toThrow(/DATABASE_URL/);
  });
});
