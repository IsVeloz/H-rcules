import { PURPOSES } from './consent.catalog';
import { computeState, isAllowed, type ConsentRecord } from './consent.policy';

const at = (iso: string): Date => new Date(iso);
const current = PURPOSES.find((p) => p.code === 'salud')!.textVersion;

describe('computeState', () => {
  it('marca como pendiente todo propósito sin registros', () => {
    const state = computeState(PURPOSES, []);
    expect(state).toHaveLength(PURPOSES.length);
    expect(state.every((entry) => entry.status === 'pending')).toBe(true);
  });

  it('usa el registro más reciente aunque lleguen desordenados', () => {
    const records: ConsentRecord[] = [
      { purpose: 'salud', textVersion: current, action: 'revoked', occurredAt: at('2026-12-03T00:00:00Z') },
      { purpose: 'salud', textVersion: current, action: 'granted', occurredAt: at('2026-12-01T00:00:00Z') },
    ];
    const salud = computeState(PURPOSES, records).find((entry) => entry.purpose === 'salud');
    expect(salud?.status).toBe('revoked');
  });

  it('exige volver a aceptar cuando cambia la versión del texto', () => {
    const records: ConsentRecord[] = [
      { purpose: 'salud', textVersion: '2025-01-v1', action: 'granted', occurredAt: at('2026-01-01T00:00:00Z') },
    ];
    const state = computeState(PURPOSES, records);
    expect(state.find((entry) => entry.purpose === 'salud')?.status).toBe('outdated');
    expect(isAllowed(state, 'salud')).toBe(false);
  });

  it('permite solo propósitos aceptados en la versión vigente', () => {
    const records: ConsentRecord[] = [
      { purpose: 'salud', textVersion: current, action: 'granted', occurredAt: at('2026-12-01T00:00:00Z') },
    ];
    const state = computeState(PURPOSES, records);
    expect(isAllowed(state, 'salud')).toBe(true);
    expect(isAllowed(state, 'guardar_fotos')).toBe(false);
  });
});
