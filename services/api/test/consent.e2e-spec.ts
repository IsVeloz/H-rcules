import request from 'supertest';
import type { App } from 'supertest/types';
import { ConsentService } from '../src/consent';
import { SubjectService } from '../src/identity';
import { createTestApp, flushEvents, type TestContext } from './helpers/test-app';

const VERSION = '2026-12-v1';

interface StateBody {
  purpose: string;
  status: string;
}

function states(res: { body: unknown }): StateBody[] {
  return res.body as StateBody[];
}

function statusOf(res: { body: unknown }, purpose: string): string | undefined {
  return states(res).find((entry) => entry.purpose === purpose)?.status;
}

describe('Consentimiento (API)', () => {
  let ctx: TestContext;
  let http: App;

  beforeEach(async () => {
    ctx = await createTestApp();
    http = ctx.app.getHttpServer() as App;
  });

  afterEach(() => ctx.close());

  it('rechaza peticiones sin token o con token de otra audiencia', async () => {
    await request(http).get('/v1/me/consents').expect(401);
    const foreign = await ctx.token('ana', ['usuario'], { audience: 'otra-api' });
    const res = await request(http).get('/v1/me/consents').set('Authorization', `Bearer ${foreign}`).expect(401);
    expect(res.body.code).toBe('AUTH_INVALID');
  });

  it('lista los propósitos con su versión vigente', async () => {
    const token = await ctx.token('ana', ['usuario']);
    const res = await request(http).get('/v1/consent/purposes').set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body).toHaveLength(6);
    expect((res.body as { required: boolean }[]).filter((p) => p.required)).toHaveLength(4);
  });

  it('otorga, revoca y deja ambos cambios en la auditoría', async () => {
    const token = await ctx.token('ana', ['usuario']);
    const initial = await request(http).get('/v1/me/consents').set('Authorization', `Bearer ${token}`).expect(200);
    expect(states(initial).every((entry) => entry.status === 'pending')).toBe(true);

    const granted = await request(http)
      .put('/v1/me/consents/salud')
      .set('Authorization', `Bearer ${token}`)
      .send({ textVersion: VERSION })
      .expect(200);
    expect(statusOf(granted, 'salud')).toBe('granted');

    ctx.advance(1000);
    const revoked = await request(http).delete('/v1/me/consents/salud').set('Authorization', `Bearer ${token}`).expect(200);
    expect(statusOf(revoked, 'salud')).toBe('revoked');

    await flushEvents(ctx);
    const events = await ctx.db.selectFrom('audit.audit_event').select(['action', 'outcome', 'purpose']).orderBy('seq').execute();
    expect(events).toEqual([
      { action: 'consent.grant', outcome: 'recorded', purpose: 'salud' },
      { action: 'consent.revoke', outcome: 'recorded', purpose: 'salud' },
    ]);
  });

  it('es idempotente: aceptar dos veces no duplica registros', async () => {
    const token = await ctx.token('ana', ['usuario']);
    for (let i = 0; i < 2; i += 1) {
      await request(http).put('/v1/me/consents/cuenta').set('Authorization', `Bearer ${token}`).send({ textVersion: VERSION }).expect(200);
    }
    const rows = await ctx.db.selectFrom('health.consent_record').selectAll().execute();
    expect(rows).toHaveLength(1);
  });

  it('rechaza aceptar un texto desactualizado y un propósito inexistente', async () => {
    const token = await ctx.token('ana', ['usuario']);
    const outdated = await request(http)
      .put('/v1/me/consents/salud')
      .set('Authorization', `Bearer ${token}`)
      .send({ textVersion: '2025-01-v1' })
      .expect(409);
    expect(outdated.body.code).toBe('CONSENT_TEXT_OUTDATED');
    expect(outdated.body.currentTextVersion).toBe(VERSION);

    const unknown = await request(http).put('/v1/me/consents/marketing').set('Authorization', `Bearer ${token}`).send({ textVersion: VERSION });
    expect(unknown.status).toBe(404);
    expect(unknown.body.code).toBe('PURPOSE_UNKNOWN');
  });

  it('valida el cuerpo y rechaza campos extra', async () => {
    const token = await ctx.token('ana', ['usuario']);
    await request(http).put('/v1/me/consents/salud').set('Authorization', `Bearer ${token}`).send({ textVersion: 'v1' }).expect(400);
    await request(http)
      .put('/v1/me/consents/salud')
      .set('Authorization', `Bearer ${token}`)
      .send({ textVersion: VERSION, subjectId: 'otro' })
      .expect(400);
  });

  it('separa a las personas: el consentimiento de una no afecta a otra', async () => {
    const ana = await ctx.token('ana', ['usuario']);
    const beto = await ctx.token('beto', ['usuario']);
    await request(http).put('/v1/me/consents/salud').set('Authorization', `Bearer ${ana}`).send({ textVersion: VERSION }).expect(200);
    const res = await request(http).get('/v1/me/consents').set('Authorization', `Bearer ${beto}`).expect(200);
    expect(statusOf(res, 'salud')).toBe('pending');
  });

  it('un profesional no puede usar las rutas de la persona', async () => {
    const token = await ctx.token('dra-rojas', ['medico']);
    const res = await request(http).get('/v1/me/consents').set('Authorization', `Bearer ${token}`).expect(403);
    expect(res.body.code).toBe('ROLE_REQUIRED');
  });

  it('la puerta niega el acceso sin consentimiento y lo deja auditado', async () => {
    const subjectId = await ctx.app.get(SubjectService).resolveSubjectId('ana');
    const consents = ctx.app.get(ConsentService);
    await expect(consents.assertAllowed(subjectId, 'salud', 'servicio-evaluacion')).rejects.toMatchObject({
      response: { code: 'CONSENT_REQUIRED' },
    });
    await consents.grant(subjectId, 'salud', VERSION, 'ana');
    await expect(consents.assertAllowed(subjectId, 'salud', 'servicio-evaluacion')).resolves.toBeUndefined();

    await flushEvents(ctx);
    const denied = await ctx.db.selectFrom('audit.audit_event').selectAll().where('outcome', '=', 'denied').execute();
    expect(denied).toHaveLength(1);
    expect(denied[0]?.actor_id).toBe('servicio-evaluacion');
  });

  it('la revocación tiene efecto inmediato aunque el estado esté en caché', async () => {
    const subjectId = await ctx.app.get(SubjectService).resolveSubjectId('ana');
    const consents = ctx.app.get(ConsentService);
    await consents.grant(subjectId, 'guardar_fotos', VERSION, 'ana');
    await consents.assertAllowed(subjectId, 'guardar_fotos', 'servicio-fotos');
    await consents.revoke(subjectId, 'guardar_fotos', 'ana');
    await expect(consents.assertAllowed(subjectId, 'guardar_fotos', 'servicio-fotos')).rejects.toMatchObject({
      response: { code: 'CONSENT_REQUIRED' },
    });
  });
});
