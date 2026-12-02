import request from 'supertest';
import type { App } from 'supertest/types';
import { createTestApp, type TestContext } from './helpers/test-app';

describe('Salud del servicio', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(() => ctx.close());

  it('responde sin token y confirma la base de datos', async () => {
    const res = await request(ctx.app.getHttpServer() as App).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok', database: 'ok' });
  });

  it('agrega cabeceras de seguridad HTTP', async () => {
    const res = await request(ctx.app.getHttpServer() as App).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});
