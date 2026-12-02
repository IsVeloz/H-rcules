import { sql } from 'kysely';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AuditService } from '../src/audit';
import { createTestApp, type TestContext } from './helpers/test-app';

describe('Auditoría', () => {
  let ctx: TestContext;
  let http: App;

  beforeEach(async () => {
    ctx = await createTestApp();
    http = ctx.app.getHttpServer() as App;
  });

  afterEach(() => ctx.close());

  it('encadena escrituras concurrentes sin huecos ni bifurcaciones', async () => {
    const audit = ctx.app.get(AuditService);
    const seqs = await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        audit.record({ actorId: `u${i}`, action: 'test.write', resource: 'test', subjectId: null, purpose: null, outcome: 'recorded' }),
      ),
    );
    expect([...seqs].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(await audit.verify()).toEqual({ valid: true, checked: 20, brokenAt: null });
  });

  it('detecta una alteración directa en la base de datos', async () => {
    const audit = ctx.app.get(AuditService);
    for (let i = 0; i < 3; i += 1) {
      await audit.record({ actorId: 'ana', action: 'consent.grant', resource: 'consent/salud', subjectId: null, purpose: 'salud', outcome: 'recorded' });
    }
    if (ctx.realPostgres) {
      // En PostgreSQL el trigger impide la edición; se simula a alguien con acceso de superusuario que lo desactiva.
      await expect(sql`UPDATE audit.audit_event SET actor_id = 'intruso' WHERE seq = 2`.execute(ctx.db)).rejects.toThrow(/solo agregar/);
      await sql`ALTER TABLE audit.audit_event DISABLE TRIGGER USER`.execute(ctx.db);
    }
    await sql`UPDATE audit.audit_event SET actor_id = 'intruso' WHERE seq = 2`.execute(ctx.db);
    const admin = await ctx.token('admin-1', ['admin']);
    const res = await request(http).get('/v1/admin/audit/verify').set('Authorization', `Bearer ${admin}`).expect(200);
    expect(res.body).toEqual({ valid: false, checked: 1, brokenAt: 2 });
  });

  it('solo administración puede verificar la cadena', async () => {
    const user = await ctx.token('ana', ['usuario']);
    await request(http).get('/v1/admin/audit/verify').set('Authorization', `Bearer ${user}`).expect(403);
  });
});
