import type { Purpose, PurposeCode } from './consent.catalog';

export interface ConsentRecord {
  purpose: string;
  textVersion: string;
  action: 'granted' | 'revoked';
  occurredAt: Date;
}

/**
 * - `granted`: aceptado en la versión vigente del texto.
 * - `outdated`: aceptado en una versión anterior; hay que volver a aceptar.
 * - `revoked`: revocado por la persona.
 * - `pending`: nunca respondido.
 */
export type ConsentStatus = 'granted' | 'outdated' | 'revoked' | 'pending';

export interface PurposeState {
  purpose: PurposeCode;
  status: ConsentStatus;
  textVersion: string | null;
  updatedAt: Date | null;
}

/** Calcula el estado vigente de cada propósito a partir de los registros (en cualquier orden). */
export function computeState(purposes: readonly Purpose[], records: readonly ConsentRecord[]): PurposeState[] {
  const latest = new Map<string, ConsentRecord>();
  for (const record of records) {
    const current = latest.get(record.purpose);
    if (!current || record.occurredAt.getTime() >= current.occurredAt.getTime()) {
      latest.set(record.purpose, record);
    }
  }
  return purposes.map((purpose) => {
    const record = latest.get(purpose.code);
    if (!record) {
      return { purpose: purpose.code, status: 'pending', textVersion: null, updatedAt: null };
    }
    const status: ConsentStatus =
      record.action === 'revoked' ? 'revoked' : record.textVersion === purpose.textVersion ? 'granted' : 'outdated';
    return { purpose: purpose.code, status, textVersion: record.textVersion, updatedAt: record.occurredAt };
  });
}

export function isAllowed(state: readonly PurposeState[], purpose: PurposeCode): boolean {
  return state.some((entry) => entry.purpose === purpose && entry.status === 'granted');
}
